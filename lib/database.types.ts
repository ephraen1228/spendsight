export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      accounts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: 'cash' | 'bank' | 'ewallet';
          initial_balance: number;
          color: string;
          emoji: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          type: 'cash' | 'bank' | 'ewallet';
          initial_balance?: number;
          color?: string;
          emoji?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          type?: 'cash' | 'bank' | 'ewallet';
          initial_balance?: number;
          color?: string;
          emoji?: string;
          is_active?: boolean;
          created_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          emoji: string;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          emoji?: string;
          color?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          emoji?: string;
          color?: string;
          created_at?: string;
        };
      };
      periods: {
        Row: {
          id: string;
          user_id: string;
          year: number;
          month: number;
          status: 'open' | 'closed';
          closed_at: string | null;
          reopened_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          year: number;
          month: number;
          status?: 'open' | 'closed';
          closed_at?: string | null;
          reopened_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          year?: number;
          month?: number;
          status?: 'open' | 'closed';
          closed_at?: string | null;
          reopened_at?: string | null;
          created_at?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          category_id: string | null;
          account_id: string | null;
          type: 'income' | 'expense';
          amount: number;
          description: string;
          date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category_id?: string | null;
          account_id?: string | null;
          type: 'income' | 'expense';
          amount: number;
          description: string;
          date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          category_id?: string | null;
          account_id?: string | null;
          type?: 'income' | 'expense';
          amount?: number;
          description?: string;
          date?: string;
          created_at?: string;
        };
      };
    };
    Views: {
      account_balances: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: 'cash' | 'bank' | 'ewallet';
          color: string;
          emoji: string;
          is_active: boolean;
          initial_balance: number;
          total_income: number;
          total_expenses: number;
          current_balance: number;
        };
      };
    };
  };
}
