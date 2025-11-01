CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE IF NOT EXISTS auth.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(255),
    provider VARCHAR(50),
    provider_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    
    CONSTRAINT users_email_unique UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS idx_users_email ON auth.users(email);

CREATE TABLE IF NOT EXISTS auth.auth_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    token VARCHAR(255) NOT NULL,
    lookup_key VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT auth_tokens_lookup_key_unique UNIQUE (lookup_key)
);

CREATE INDEX IF NOT EXISTS idx_auth_tokens_email ON auth.auth_tokens(email);
CREATE INDEX IF NOT EXISTS idx_auth_tokens_type ON auth.auth_tokens(type);
CREATE INDEX IF NOT EXISTS idx_auth_tokens_expires_at ON auth.auth_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_auth_tokens_lookup_key ON auth.auth_tokens(lookup_key);

CREATE TABLE IF NOT EXISTS auth.refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_refresh_tokens_user_id FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
    
    CONSTRAINT refresh_tokens_token_unique UNIQUE (token)
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON auth.refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON auth.refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON auth.refresh_tokens(expires_at);

CREATE TABLE IF NOT EXISTS auth.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    
    theme VARCHAR(20) NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'auto')),
    language VARCHAR(10) NOT NULL DEFAULT 'pt-BR' CHECK (language IN ('pt-BR', 'en-US', 'es-ES')),
    timezone VARCHAR(50) NOT NULL DEFAULT 'America/Sao_Paulo',
    
    additional_settings JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_user_preferences_user_id FOREIGN KEY (user_id) 
        REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT user_preferences_user_id_unique UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON auth.user_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_theme ON auth.user_preferences(theme);
CREATE INDEX IF NOT EXISTS idx_user_preferences_language ON auth.user_preferences(language);
CREATE INDEX IF NOT EXISTS idx_user_preferences_additional ON auth.user_preferences USING GIN (additional_settings);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_auth_tokens_updated_at BEFORE UPDATE ON auth.auth_tokens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_refresh_tokens_updated_at BEFORE UPDATE ON auth.refresh_tokens
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON auth.user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION get_user_preferences(p_user_id UUID)
RETURNS TABLE (
    theme VARCHAR(20),
    language VARCHAR(10),
    timezone VARCHAR(50),
    additional_settings JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(up.theme, 'light'::VARCHAR(20)) as theme,
        COALESCE(up.language, 'pt-BR'::VARCHAR(10)) as language,
        COALESCE(up.timezone, 'America/Sao_Paulo'::VARCHAR(50)) as timezone,
        COALESCE(up.additional_settings, '{}'::jsonb) as additional_settings
    FROM auth.users u
    LEFT JOIN auth.user_preferences up ON u.id = up.user_id
    WHERE u.id = p_user_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION cleanup_expired_tokens()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM auth.auth_tokens
    WHERE expires_at < CURRENT_TIMESTAMP;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    DELETE FROM auth.refresh_tokens
    WHERE expires_at < CURRENT_TIMESTAMP;
    
    GET DIAGNOSTICS deleted_count = deleted_count + ROW_COUNT;
    
    RETURN deleted_count;
END;
$$ language 'plpgsql';

COMMENT ON TABLE auth.users IS 'Stores user information from various authentication providers (email, Google OAuth, etc.)';
COMMENT ON TABLE auth.auth_tokens IS 'Temporary tokens for magic link and OTP authentication with expiration';
COMMENT ON TABLE auth.refresh_tokens IS 'Long-lived refresh tokens for JWT renewal, tied to specific users';
COMMENT ON TABLE auth.user_preferences IS 'User preferences with critical settings as typed columns and flexible JSONB for additional settings';

COMMENT ON COLUMN auth.users.provider IS 'Authentication provider: email, google, etc.';
COMMENT ON COLUMN auth.users.provider_id IS 'Provider-specific user ID (Google ID, etc.)';
COMMENT ON COLUMN auth.auth_tokens.lookup_key IS 'Fast lookup hash for finding tokens without exposing actual token';
COMMENT ON COLUMN auth.auth_tokens.type IS 'Token type: magic_link or otp';
COMMENT ON COLUMN auth.refresh_tokens.used IS 'Flag to mark if token has been used (for security)';

COMMENT ON COLUMN auth.user_preferences.theme IS 'UI theme preference: light, dark, or auto (system-based)';
COMMENT ON COLUMN auth.user_preferences.language IS 'User interface language preference';
COMMENT ON COLUMN auth.user_preferences.timezone IS 'User timezone for date/time display and notifications';
COMMENT ON COLUMN auth.user_preferences.additional_settings IS 'Flexible JSONB field for non-critical preferences (notifications, date format, etc.)';

SELECT 'Auth service database migration completed successfully!' as status;