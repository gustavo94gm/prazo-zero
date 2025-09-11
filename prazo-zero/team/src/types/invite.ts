export interface Invite {
  id: string;
  company_id: string;
  email: string;
  invited_by: string;
  status: string;
  expires_at: string;
  created_at: string;
  inviteToken?: string;
}
