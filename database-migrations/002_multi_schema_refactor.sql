CREATE SCHEMA IF NOT EXISTS tenants;
CREATE SCHEMA IF NOT EXISTS catalog;
CREATE SCHEMA IF NOT EXISTS auditing;
CREATE SCHEMA IF NOT EXISTS integrations;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TABLE tenants.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    owner_id TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'cancelled')),
    settings JSONB DEFAULT '{}',
    api_key TEXT,
    awise_api_token TEXT,
    awise_branch TEXT,
    awise_company TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ WITH TIME ZONE
);

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON tenants.companies
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE tenants.company_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES tenants.companies(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    email TEXT NOT NULL,
    display_name TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    invited_by TEXT,
    invited_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, user_id)
);

CREATE TRIGGER update_company_members_updated_at BEFORE UPDATE ON tenants.company_members
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE tenants.company_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES tenants.companies(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    invited_by TEXT NOT NULL,
    invite_token TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
    expires_at TIMESTAMPTZ NOT NULL,
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE catalog.global_products (
    ean TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT,
    weight NUMERIC,
    unit TEXT DEFAULT 'un',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_global_products_updated_at BEFORE UPDATE ON catalog.global_products
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE catalog.global_products
ADD CONSTRAINT check_valid_ean
CHECK (ean ~ '^[0-9]{8,14}$');

CREATE TABLE catalog.company_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES tenants.companies(id) ON DELETE CASCADE,
    ean TEXT NOT NULL REFERENCES catalog.global_products(ean),
    custom_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, ean)
);

CREATE TRIGGER update_company_products_updated_at BEFORE UPDATE ON catalog.company_products
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE catalog.inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_product_id UUID NOT NULL REFERENCES catalog.company_products(id) ON DELETE CASCADE,
    batch_number TEXT NOT NULL,
    expiry_date DATE NOT NULL,
    registered_date TIMESTAMPTZ DEFAULT NOW(),
    quantity_in_stock INTEGER NOT NULL DEFAULT 0 CHECK (quantity_in_stock >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON catalog.inventory
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE catalog.inventory
ADD CONSTRAINT check_expiry_date_not_past
CHECK (expiry_date >= CURRENT_DATE);

CREATE TABLE auditing.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES tenants.companies(id) ON DELETE CASCADE,
    user_id TEXT,
    member_id UUID REFERENCES tenants.company_members(id) ON DELETE SET NULL,
    table_name TEXT NOT NULL,
    record_id TEXT NOT NULL,
    operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],
    ip_address INET,
    user_agent TEXT,
    session_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE auditing.company_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES tenants.companies(id) ON DELETE CASCADE,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC NOT NULL,
    dimensions JSONB DEFAULT '{}',
    recorded_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(company_id, metric_name, recorded_at)
);

CREATE TABLE integrations.company_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES tenants.companies(id) ON DELETE CASCADE,
    integration_type TEXT NOT NULL,
    config JSONB NOT NULL DEFAULT '{}',
    credentials_encrypted TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    last_sync_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_company_members_company_id ON tenants.company_members(company_id);
CREATE INDEX idx_company_products_company_id ON catalog.company_products(company_id);
CREATE INDEX idx_audit_logs_company_id_created_at ON auditing.audit_logs(company_id, created_at DESC);
CREATE INDEX idx_inventory_expiry_date ON catalog.inventory(expiry_date);
CREATE INDEX idx_inventory_batch_number ON catalog.inventory(batch_number);
CREATE INDEX idx_inventory_company_product_id ON catalog.inventory(company_product_id);
CREATE INDEX idx_inventory_expiry_alerts ON catalog.inventory(company_product_id, expiry_date);
CREATE INDEX idx_inventory_batch_lookup ON catalog.inventory(company_product_id, batch_number);
CREATE INDEX idx_global_products_name_gin ON catalog.global_products USING GIN(to_tsvector('portuguese', name));
CREATE INDEX idx_company_products_custom_name_gin ON catalog.company_products USING GIN(to_tsvector('portuguese', COALESCE(custom_name, '')));

ALTER TABLE tenants.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants.company_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog.company_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalog.inventory ENABLE ROW LEVEL SECURITY;