export interface UserPreferences {
  id?: string;
  userId: string;
  theme: 'light' | 'dark' | 'auto';
  language: 'pt-BR' | 'en-US' | 'es-ES';
  timezone: string;
  additionalSettings?: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateUserPreferencesRequest {
  theme?: 'light' | 'dark' | 'auto';
  language?: 'pt-BR' | 'en-US' | 'es-ES';
  timezone?: string;
  additionalSettings?: Record<string, unknown>;
}
