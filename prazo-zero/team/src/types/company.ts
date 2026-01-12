export interface CompanySettings {
  awise_branches?: string[];
  awise_processing?: boolean;
  notification_days_before_expiry?: number;
  [key: string]: unknown;
}

export interface Company {
  id: string;
  name: string;
  owner_id: string;
  status: string;
  settings: CompanySettings;
  created_at: string;
  updated_at: string;
  awise_api_token?: string | null;
  awise_branch?: string | null;
  awise_company?: string | null;
}
