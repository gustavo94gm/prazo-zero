-- Triggers para notificações em tempo real via WebSocket
-- Este arquivo deve ser executado no banco de dados PostgreSQL

-- Função para criar logs de produto automaticamente
CREATE OR REPLACE FUNCTION loja.log_produto_changes()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO loja.produtos_logs (
        produto_id,
        acao,
        dados_anteriores,
        dados_novos,
        timestamp
    ) VALUES (
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP != 'DELETE' THEN row_to_json(NEW) ELSE NULL END,
        NOW()
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger para produtos
DROP TRIGGER IF EXISTS produtos_log_trigger ON loja.produtos;
CREATE TRIGGER produtos_log_trigger
    AFTER INSERT OR UPDATE OR DELETE ON loja.produtos
    FOR EACH ROW
    EXECUTE FUNCTION loja.log_produto_changes();

-- Função para notificações NOTIFY (pode ser usada por um listener externo)
CREATE OR REPLACE FUNCTION loja.notify_produto_changes()
RETURNS TRIGGER AS $$
DECLARE
    notification json;
BEGIN
    notification = json_build_object(
        'table', 'produtos',
        'action', TG_OP,
        'id', COALESCE(NEW.id, OLD.id),
        'data', CASE WHEN TG_OP != 'DELETE' THEN row_to_json(NEW) ELSE NULL END,
        'old_data', CASE WHEN TG_OP = 'UPDATE' OR TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END
    );
    
    PERFORM pg_notify('produto_changes', notification::text);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger para notificações de produtos
DROP TRIGGER IF EXISTS produtos_notify_trigger ON loja.produtos;
CREATE TRIGGER produtos_notify_trigger
    AFTER INSERT OR UPDATE OR DELETE ON loja.produtos
    FOR EACH ROW
    EXECUTE FUNCTION loja.notify_produto_changes();

-- Função para notificações de logs
CREATE OR REPLACE FUNCTION loja.notify_produto_log_changes()
RETURNS TRIGGER AS $$
DECLARE
    notification json;
BEGIN
    notification = json_build_object(
        'table', 'produtos_logs',
        'action', TG_OP,
        'id', NEW.id,
        'data', row_to_json(NEW)
    );
    
    PERFORM pg_notify('produto_log_changes', notification::text);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para notificações de logs
DROP TRIGGER IF EXISTS produtos_logs_notify_trigger ON loja.produtos_logs;
CREATE TRIGGER produtos_logs_notify_trigger
    AFTER INSERT ON loja.produtos_logs
    FOR EACH ROW
    EXECUTE FUNCTION loja.notify_produto_log_changes();

-- Verificar se as tabelas existem e criar índices se necessário
CREATE INDEX IF NOT EXISTS idx_produtos_data_validade ON loja.produtos(data_de_validade);
CREATE INDEX IF NOT EXISTS idx_produtos_produto_ean ON loja.produtos(produto_ean);
CREATE INDEX IF NOT EXISTS idx_produtos_logs_produto_id ON loja.produtos_logs(produto_id);
CREATE INDEX IF NOT EXISTS idx_produtos_logs_timestamp ON loja.produtos_logs(timestamp DESC);
