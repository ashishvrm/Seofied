// Subset of the Supabase schema used by server code. Replaced by the full generated types when
// the v2 schema lands; from then on regenerate after each migration instead of editing by hand.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamps = { updated_at: string };

export type Database = {
  __InternalSupabase: { PostgrestVersion: '14.18' };
  public: {
    Tables: {
      ai_job_routing: {
        Row: { job: string; provider: string; workspace_id: string };
        Insert: { job: string; provider: string; workspace_id: string };
        Update: { job?: string; provider?: string; workspace_id?: string };
        Relationships: [];
      };
      ai_providers: {
        Row: { description: string; enabled: boolean; masked_key: string; name: string; position: number; provider: string; workspace_id: string };
        Insert: { description?: string; enabled?: boolean; masked_key?: string; name: string; position?: number; provider: string; workspace_id: string };
        Update: { description?: string; enabled?: boolean; masked_key?: string; name?: string; position?: number; provider?: string; workspace_id?: string };
        Relationships: [];
      };
      alerts: {
        Row: { button_label: string; client_id: string; go_screen: string; id: string; message: string; position: number; resolved: boolean; severity: string; time_label: string; title: string };
        Insert: { client_id: string; id: string; title: string; button_label?: string; go_screen?: string; message?: string; position?: number; resolved?: boolean; severity?: string; time_label?: string };
        Update: Partial<Database['public']['Tables']['alerts']['Row']>;
        Relationships: [];
      };
      client_datasets: {
        Row: { client_id: string; data: Json; key: string } & Timestamps;
        Insert: { client_id: string; data: Json; key: string; updated_at?: string };
        Update: { client_id?: string; data?: Json; key?: string; updated_at?: string };
        Relationships: [];
      };
      clients: {
        Row: {
          ai_share: number; attention_level: number; created_at: string; health: number; id: string; industry: string; name: string; page_one_keywords: number;
          position: number; primary_domain: string | null; sites_count: number; status_note: string; visibility: number; visibility_delta: number; workspace_id: string;
        };
        Insert: { name: string; workspace_id: string } & Partial<Omit<Database['public']['Tables']['clients']['Row'], 'name' | 'workspace_id'>>;
        Update: Partial<Database['public']['Tables']['clients']['Row']>;
        Relationships: [];
      };
      profiles: {
        Row: { full_name: string; title: string; user_id: string } & Timestamps;
        Insert: { user_id: string; full_name?: string; title?: string; updated_at?: string };
        Update: { full_name?: string; title?: string; updated_at?: string; user_id?: string };
        Relationships: [];
      };
      tasks: {
        Row: { client_id: string; done: boolean; due_label: string; id: string; module: string; owner: string; position: number; priority: string; title: string };
        Insert: { client_id: string; id: string; module: string; title: string; done?: boolean; due_label?: string; owner?: string; position?: number; priority?: string };
        Update: Partial<Database['public']['Tables']['tasks']['Row']>;
        Relationships: [];
      };
      workspace_users: {
        Row: { created_at: string; role: string; user_id: string; workspace_id: string };
        Insert: { user_id: string; workspace_id: string; created_at?: string; role?: string };
        Update: { created_at?: string; role?: string; user_id?: string; workspace_id?: string };
        Relationships: [];
      };
      workspaces: {
        Row: { created_at: string; id: string; name: string; plan: string };
        Insert: { name: string; created_at?: string; id?: string; plan?: string };
        Update: { created_at?: string; id?: string; name?: string; plan?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      replace_rows: { Args: { p_owner: string; p_rows: Json; p_table: string }; Returns: undefined };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
