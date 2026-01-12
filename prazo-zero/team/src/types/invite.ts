export interface Invite {
  id: string;
  company_id: string;
  company_name?: string;
  email: string;
  invited_by: string;
  invited_by_email?: string;
  status: string;
  expires_at: string;
  created_at: string;
  invited_at?: string;
  inviteToken?: string;
}
