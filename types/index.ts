export type Profile = {
  id: string;
  display_name: string | null;
  currency_code: string;
  currency_symbol: string;
  currency_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Invitation = {
  id: string;
  inviter_id: string;
  invitee_email: string;
  invitee_id: string | null;
  token: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  expires_at: string;
  created_at: string;
};

export type HouseholdMember = {
  id: string;
  owner_id: string;
  member_id: string;
  joined_at: string;
  profiles?: { display_name: string | null; currency_code: string };
};

export type Workspace = {
  owner_id: string;
  display_name: string;
  currency_code: string;
  currency_symbol: string;
  currency_name: string;
  is_own: boolean;
};

export type AccountType = 'cash' | 'bank' | 'ewallet';
export type PeriodStatus = 'open' | 'closed';
export type TransactionType = 'income' | 'expense';

export type Account = {
  id: string;
  user_id: string;
  name: string;
  type: AccountType;
  initial_balance: number;
  color: string;
  emoji: string;
  is_active: boolean;
  created_at: string;
};

export type AccountBalance = Account & {
  total_income: number;
  total_expenses: number;
  current_balance: number;
};

export type Period = {
  id: string;
  user_id: string;
  year: number;
  month: number;
  status: PeriodStatus;
  closed_at: string | null;
  reopened_at: string | null;
  created_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  category_id: string | null;
  account_id: string | null;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  created_at: string;
  categories: { name: string; emoji: string; color: string } | null;
  accounts: { name: string; emoji: string; color: string; type: AccountType } | null;
};
