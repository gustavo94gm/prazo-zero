# BarcodeReader - Componente de Leitura de Código de Barras

Um componente React simples e eficiente para ler códigos de barras usando a câmera do dispositivo.

## Funcionalidades

✅ **Acesso à câmera nativo** - Usa a API getUserMedia do navegador  
✅ **Múltiplas câmeras** - Suporte para alternar entre câmeras (frontal/traseira)  
✅ **Permissões inteligentes** - Gerenciamento automático de permissões  
✅ **Interface clean** - UI moderna usando shadcn/ui  
✅ **TypeScript** - Totalmente tipado  
✅ **Responsivo** - Funciona em desktop e mobile

## Como usar

### Importação básica

```tsx
import BarcodeReader from "./components/BarcodeReader";

function MeuComponente() {
  const handleResult = (codigo: string) => {
    console.log("Código lido:", codigo);
    // Fazer algo com o código
  };

  const handleError = (error: string) => {
    console.error("Erro no scanner:", error);
  };

  return <BarcodeReader onResult={handleResult} onError={handleError} />;
}
```

### Props

| Prop       | Tipo                      | Obrigatório | Descrição                                |
| ---------- | ------------------------- | ----------- | ---------------------------------------- |
| `onResult` | `(data: string) => void`  | ✅          | Callback chamado quando um código é lido |
| `onError`  | `(error: string) => void` | ❌          | Callback para tratar erros               |

### Exemplo completo

Veja o arquivo `ExemploBarcodeReader.tsx` para um exemplo completo de como implementar o componente com histórico de leituras.

## Recursos técnicos

### Bibliotecas utilizadas

- **html5-qrcode** - Para leitura de códigos de barras
- **react-icons** - Para ícones da interface
- **shadcn/ui** - Para componentes de UI

### Funcionalidades da câmera

- Detecção automática de câmeras disponíveis
- Alternância entre câmeras (botão de troca)
- Permissões granulares
- Limpeza automática de recursos

### Tratamento de erros

- Verificação de suporte do navegador
- Gerenciamento de permissões negadas
- Fallbacks para dispositivos sem câmera
- Mensagens de erro amigáveis

## Compatibilidade

- ✅ Chrome 53+
- ✅ Firefox 36+
- ✅ Safari 11+
- ✅ Edge 12+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Limitações

- Requer HTTPS em produção (exceto localhost)
- Não funciona em navegadores muito antigos
- Depende de permissão do usuário para acessar câmera

## Próximos passos

Para integrar no seu projeto:

1. Importe o componente onde necessário
2. Implemente os callbacks `onResult` e `onError`
3. Trate os dados do código de barras conforme sua necessidade
4. Adicione lógica de negócio (salvar no banco, validar, etc.)
