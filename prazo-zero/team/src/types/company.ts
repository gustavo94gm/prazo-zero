export interface Company {
  id: string;
  name: string;
  owner_id: string;
  status: string;
  settings: unknown;
  created_at: string;
  updated_at: string;
  awise_api_token?: string | null;
  awise_branch?: string | null;
  awise_company?: string | null;
}
