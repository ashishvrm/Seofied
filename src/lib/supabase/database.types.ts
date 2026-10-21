// Generated from the Supabase schema by scripts/db/write-types.mjs. Do not edit by hand.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      agent_activity: {
        Row: {
          agent_id: string;
          client_id: string;
          id: string;
          occurred_at: string;
          summary: string;
        };
        Insert: {
          agent_id: string;
          client_id: string;
          id?: string;
          occurred_at?: string;
          summary: string;
        };
        Update: {
          agent_id?: string;
          client_id?: string;
          id?: string;
          occurred_at?: string;
          summary?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'agent_activity_agent_id_fkey';
            columns: ['agent_id'];
            isOneToOne: false;
            referencedRelation: 'agents';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'agent_activity_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      agent_approvals: {
        Row: {
          agent_id: string;
          client_id: string;
          created_at: string;
          decided_at: string | null;
          decided_by: string | null;
          detail: string;
          id: string;
          status: Database['public']['Enums']['approval_status'];
          title: string;
          updated_at: string;
        };
        Insert: {
          agent_id: string;
          client_id: string;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          detail?: string;
          id?: string;
          status?: Database['public']['Enums']['approval_status'];
          title: string;
          updated_at?: string;
        };
        Update: {
          agent_id?: string;
          client_id?: string;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          detail?: string;
          id?: string;
          status?: Database['public']['Enums']['approval_status'];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'agent_approvals_agent_id_fkey';
            columns: ['agent_id'];
            isOneToOne: false;
            referencedRelation: 'agents';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'agent_approvals_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      agents: {
        Row: {
          agent_key: string;
          client_id: string;
          created_at: string;
          description: string;
          enabled: boolean;
          id: string;
          last_run_at: string | null;
          last_run_summary: string;
          mode: Database['public']['Enums']['agent_mode'];
          name: string;
          position: number;
          schedule_label: string;
          updated_at: string;
        };
        Insert: {
          agent_key: string;
          client_id: string;
          created_at?: string;
          description?: string;
          enabled?: boolean;
          id?: string;
          last_run_at?: string | null;
          last_run_summary?: string;
          mode?: Database['public']['Enums']['agent_mode'];
          name: string;
          position?: number;
          schedule_label?: string;
          updated_at?: string;
        };
        Update: {
          agent_key?: string;
          client_id?: string;
          created_at?: string;
          description?: string;
          enabled?: boolean;
          id?: string;
          last_run_at?: string | null;
          last_run_summary?: string;
          mode?: Database['public']['Enums']['agent_mode'];
          name?: string;
          position?: number;
          schedule_label?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'agents_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      ai_job_routing: {
        Row: {
          job: Database['public']['Enums']['ai_job'];
          provider: Database['public']['Enums']['ai_provider'];
          updated_at: string;
          workspace_id: string;
        };
        Insert: {
          job: Database['public']['Enums']['ai_job'];
          provider: Database['public']['Enums']['ai_provider'];
          updated_at?: string;
          workspace_id: string;
        };
        Update: {
          job?: Database['public']['Enums']['ai_job'];
          provider?: Database['public']['Enums']['ai_provider'];
          updated_at?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'ai_job_routing_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      ai_provider_settings: {
        Row: {
          enabled: boolean;
          encrypted_key: string | null;
          key_hint: string;
          model: string;
          monthly_spend_cents: number;
          provider: Database['public']['Enums']['ai_provider'];
          updated_at: string;
          workspace_id: string;
        };
        Insert: {
          enabled?: boolean;
          encrypted_key?: string | null;
          key_hint?: string;
          model?: string;
          monthly_spend_cents?: number;
          provider: Database['public']['Enums']['ai_provider'];
          updated_at?: string;
          workspace_id: string;
        };
        Update: {
          enabled?: boolean;
          encrypted_key?: string | null;
          key_hint?: string;
          model?: string;
          monthly_spend_cents?: number;
          provider?: Database['public']['Enums']['ai_provider'];
          updated_at?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'ai_provider_settings_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      alert_rules: {
        Row: {
          channel: string;
          client_id: string;
          condition: string;
          created_at: string;
          enabled: boolean;
          id: string;
          position: number;
          updated_at: string;
        };
        Insert: {
          channel?: string;
          client_id: string;
          condition: string;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          position?: number;
          updated_at?: string;
        };
        Update: {
          channel?: string;
          client_id?: string;
          condition?: string;
          created_at?: string;
          enabled?: boolean;
          id?: string;
          position?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'alert_rules_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      alerts: {
        Row: {
          action_label: string;
          client_id: string;
          created_at: string;
          id: string;
          message: string;
          occurred_at: string;
          resolved_at: string | null;
          severity: Database['public']['Enums']['alert_severity'];
          snoozed_until: string | null;
          target_screen: Database['public']['Enums']['app_screen'];
          title: string;
          updated_at: string;
        };
        Insert: {
          action_label?: string;
          client_id: string;
          created_at?: string;
          id?: string;
          message?: string;
          occurred_at?: string;
          resolved_at?: string | null;
          severity?: Database['public']['Enums']['alert_severity'];
          snoozed_until?: string | null;
          target_screen?: Database['public']['Enums']['app_screen'];
          title: string;
          updated_at?: string;
        };
        Update: {
          action_label?: string;
          client_id?: string;
          created_at?: string;
          id?: string;
          message?: string;
          occurred_at?: string;
          resolved_at?: string | null;
          severity?: Database['public']['Enums']['alert_severity'];
          snoozed_until?: string | null;
          target_screen?: Database['public']['Enums']['app_screen'];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'alerts_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      api_keys: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          key_hash: string;
          key_prefix: string;
          last_used_at: string | null;
          name: string;
          revoked_at: string | null;
          updated_at: string;
          workspace_id: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          key_hash: string;
          key_prefix: string;
          last_used_at?: string | null;
          name: string;
          revoked_at?: string | null;
          updated_at?: string;
          workspace_id: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          key_hash?: string;
          key_prefix?: string;
          last_used_at?: string | null;
          name?: string;
          revoked_at?: string | null;
          updated_at?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'api_keys_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      audit_events: {
        Row: {
          action: string;
          actor_label: string;
          actor_user_id: string | null;
          client_id: string | null;
          id: string;
          occurred_at: string;
          workspace_id: string;
        };
        Insert: {
          action: string;
          actor_label: string;
          actor_user_id?: string | null;
          client_id?: string | null;
          id?: string;
          occurred_at?: string;
          workspace_id: string;
        };
        Update: {
          action?: string;
          actor_label?: string;
          actor_user_id?: string | null;
          client_id?: string | null;
          id?: string;
          occurred_at?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'audit_events_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'audit_events_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      background_jobs: {
        Row: {
          attempts: number;
          client_id: string | null;
          created_at: string;
          created_by: string | null;
          dedupe_key: string | null;
          finished_at: string | null;
          id: string;
          kind: string;
          last_error: string;
          lease_expires_at: string | null;
          max_attempts: number;
          payload: Json;
          priority: number;
          progress: Json;
          result: Json | null;
          run_after: string;
          started_at: string | null;
          status: string;
          updated_at: string;
          worker_id: string | null;
          workspace_id: string;
        };
        Insert: {
          attempts?: number;
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          dedupe_key?: string | null;
          finished_at?: string | null;
          id?: string;
          kind: string;
          last_error?: string;
          lease_expires_at?: string | null;
          max_attempts?: number;
          payload?: Json;
          priority?: number;
          progress?: Json;
          result?: Json | null;
          run_after?: string;
          started_at?: string | null;
          status?: string;
          updated_at?: string;
          worker_id?: string | null;
          workspace_id: string;
        };
        Update: {
          attempts?: number;
          client_id?: string | null;
          created_at?: string;
          created_by?: string | null;
          dedupe_key?: string | null;
          finished_at?: string | null;
          id?: string;
          kind?: string;
          last_error?: string;
          lease_expires_at?: string | null;
          max_attempts?: number;
          payload?: Json;
          priority?: number;
          progress?: Json;
          result?: Json | null;
          run_after?: string;
          started_at?: string | null;
          status?: string;
          updated_at?: string;
          worker_id?: string | null;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'background_jobs_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'background_jobs_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      business_listings: {
        Row: {
          address: string;
          client_id: string;
          created_at: string;
          health_score: number;
          id: string;
          kind: Database['public']['Enums']['listing_kind'];
          location_id: string | null;
          name: string;
          position: number;
          rating: number;
          review_count: number;
          status: Database['public']['Enums']['listing_status'];
          updated_at: string;
        };
        Insert: {
          address?: string;
          client_id: string;
          created_at?: string;
          health_score?: number;
          id?: string;
          kind?: Database['public']['Enums']['listing_kind'];
          location_id?: string | null;
          name: string;
          position?: number;
          rating?: number;
          review_count?: number;
          status?: Database['public']['Enums']['listing_status'];
          updated_at?: string;
        };
        Update: {
          address?: string;
          client_id?: string;
          created_at?: string;
          health_score?: number;
          id?: string;
          kind?: Database['public']['Enums']['listing_kind'];
          location_id?: string | null;
          name?: string;
          position?: number;
          rating?: number;
          review_count?: number;
          status?: Database['public']['Enums']['listing_status'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'business_listings_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'business_listings_location_id_fkey';
            columns: ['location_id'];
            isOneToOne: false;
            referencedRelation: 'business_locations';
            referencedColumns: ['id'];
          },
        ];
      };
      business_locations: {
        Row: {
          address: string;
          attributes: string[];
          business_name: string;
          client_id: string;
          created_at: string;
          description: string;
          id: string;
          name: string;
          opening_hours: Json;
          phone: string;
          position: number;
          primary_category: string;
          updated_at: string;
          website: string;
        };
        Insert: {
          address: string;
          attributes?: string[];
          business_name: string;
          client_id: string;
          created_at?: string;
          description?: string;
          id?: string;
          name: string;
          opening_hours?: Json;
          phone: string;
          position?: number;
          primary_category?: string;
          updated_at?: string;
          website?: string;
        };
        Update: {
          address?: string;
          attributes?: string[];
          business_name?: string;
          client_id?: string;
          created_at?: string;
          description?: string;
          id?: string;
          name?: string;
          opening_hours?: Json;
          phone?: string;
          position?: number;
          primary_category?: string;
          updated_at?: string;
          website?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'business_locations_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      business_posts: {
        Row: {
          body: string;
          call_to_action: Database['public']['Enums']['post_call_to_action'];
          clicks: number | null;
          client_id: string;
          created_at: string;
          id: string;
          location_id: string | null;
          post_type: Database['public']['Enums']['post_type'];
          published_at: string | null;
          scheduled_for: string | null;
          status: Database['public']['Enums']['post_status'];
          title: string;
          updated_at: string;
          views: number | null;
        };
        Insert: {
          body?: string;
          call_to_action?: Database['public']['Enums']['post_call_to_action'];
          clicks?: number | null;
          client_id: string;
          created_at?: string;
          id?: string;
          location_id?: string | null;
          post_type?: Database['public']['Enums']['post_type'];
          published_at?: string | null;
          scheduled_for?: string | null;
          status?: Database['public']['Enums']['post_status'];
          title: string;
          updated_at?: string;
          views?: number | null;
        };
        Update: {
          body?: string;
          call_to_action?: Database['public']['Enums']['post_call_to_action'];
          clicks?: number | null;
          client_id?: string;
          created_at?: string;
          id?: string;
          location_id?: string | null;
          post_type?: Database['public']['Enums']['post_type'];
          published_at?: string | null;
          scheduled_for?: string | null;
          status?: Database['public']['Enums']['post_status'];
          title?: string;
          updated_at?: string;
          views?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'business_posts_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'business_posts_location_id_fkey';
            columns: ['location_id'];
            isOneToOne: false;
            referencedRelation: 'business_locations';
            referencedColumns: ['id'];
          },
        ];
      };
      business_questions: {
        Row: {
          answer: string | null;
          answered_at: string | null;
          asked_at: string;
          client_id: string;
          created_at: string;
          id: string;
          is_owner_question: boolean;
          location_id: string | null;
          question: string;
          updated_at: string;
        };
        Insert: {
          answer?: string | null;
          answered_at?: string | null;
          asked_at?: string;
          client_id: string;
          created_at?: string;
          id?: string;
          is_owner_question?: boolean;
          location_id?: string | null;
          question: string;
          updated_at?: string;
        };
        Update: {
          answer?: string | null;
          answered_at?: string | null;
          asked_at?: string;
          client_id?: string;
          created_at?: string;
          id?: string;
          is_owner_question?: boolean;
          location_id?: string | null;
          question?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'business_questions_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'business_questions_location_id_fkey';
            columns: ['location_id'];
            isOneToOne: false;
            referencedRelation: 'business_locations';
            referencedColumns: ['id'];
          },
        ];
      };
      citation_campaign_directories: {
        Row: {
          campaign_id: string;
          client_id: string;
          created_at: string;
          directory_key: string;
          id: string;
          status: Database['public']['Enums']['campaign_directory_status'];
          updated_at: string;
        };
        Insert: {
          campaign_id: string;
          client_id: string;
          created_at?: string;
          directory_key: string;
          id?: string;
          status?: Database['public']['Enums']['campaign_directory_status'];
          updated_at?: string;
        };
        Update: {
          campaign_id?: string;
          client_id?: string;
          created_at?: string;
          directory_key?: string;
          id?: string;
          status?: Database['public']['Enums']['campaign_directory_status'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'citation_campaign_directories_campaign_id_fkey';
            columns: ['campaign_id'];
            isOneToOne: false;
            referencedRelation: 'citation_campaigns';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'citation_campaign_directories_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      citation_campaigns: {
        Row: {
          campaign_type: Database['public']['Enums']['citation_campaign_type'];
          client_id: string;
          created_at: string;
          due_date: string | null;
          id: string;
          location_id: string | null;
          location_name: string;
          name: string;
          owner_initials: string;
          position: number;
          status: Database['public']['Enums']['campaign_status'];
          updated_at: string;
        };
        Insert: {
          campaign_type?: Database['public']['Enums']['citation_campaign_type'];
          client_id: string;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          location_id?: string | null;
          location_name?: string;
          name: string;
          owner_initials?: string;
          position?: number;
          status?: Database['public']['Enums']['campaign_status'];
          updated_at?: string;
        };
        Update: {
          campaign_type?: Database['public']['Enums']['citation_campaign_type'];
          client_id?: string;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          location_id?: string | null;
          location_name?: string;
          name?: string;
          owner_initials?: string;
          position?: number;
          status?: Database['public']['Enums']['campaign_status'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'citation_campaigns_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'citation_campaigns_location_id_fkey';
            columns: ['location_id'];
            isOneToOne: false;
            referencedRelation: 'business_locations';
            referencedColumns: ['id'];
          },
        ];
      };
      client_competitors: {
        Row: {
          client_id: string;
          created_at: string;
          domain: string;
          id: string;
          keyword_overlap_percent: number | null;
          position: number;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          domain: string;
          id?: string;
          keyword_overlap_percent?: number | null;
          position?: number;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          domain?: string;
          id?: string;
          keyword_overlap_percent?: number | null;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'client_competitors_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      client_datasets: {
        Row: {
          client_id: string;
          data: Json;
          key: string;
          refreshed_at: string;
          source: string;
        };
        Insert: {
          client_id: string;
          data: Json;
          key: string;
          refreshed_at?: string;
          source?: string;
        };
        Update: {
          client_id?: string;
          data?: Json;
          key?: string;
          refreshed_at?: string;
          source?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'client_datasets_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      client_funnels: {
        Row: {
          client_id: string;
          created_at: string;
          created_by: string | null;
          created_by_suggestion: boolean;
          description: string;
          id: string;
          kind: string;
          name: string;
          position: number;
          search_intent: Json | null;
          stages: Json;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          created_by_suggestion?: boolean;
          description?: string;
          id?: string;
          kind: string;
          name: string;
          position?: number;
          search_intent?: Json | null;
          stages?: Json;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          created_by_suggestion?: boolean;
          description?: string;
          id?: string;
          kind?: string;
          name?: string;
          position?: number;
          search_intent?: Json | null;
          stages?: Json;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'client_funnels_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      client_google_properties: {
        Row: {
          client_id: string;
          connection_id: string;
          created_at: string;
          last_sync_error: string;
          last_sync_status: string;
          last_synced_at: string | null;
          product: string;
          property_id: string;
          property_name: string;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          connection_id: string;
          created_at?: string;
          last_sync_error?: string;
          last_sync_status?: string;
          last_synced_at?: string | null;
          product: string;
          property_id: string;
          property_name?: string;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          connection_id?: string;
          created_at?: string;
          last_sync_error?: string;
          last_sync_status?: string;
          last_synced_at?: string | null;
          product?: string;
          property_id?: string;
          property_name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'client_google_properties_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'client_google_properties_connection_id_fkey';
            columns: ['connection_id'];
            isOneToOne: false;
            referencedRelation: 'google_connections';
            referencedColumns: ['id'];
          },
        ];
      };
      client_settings: {
        Row: {
          client_id: string;
          key: string;
          updated_at: string;
          value: Json;
        };
        Insert: {
          client_id: string;
          key: string;
          updated_at?: string;
          value: Json;
        };
        Update: {
          client_id?: string;
          key?: string;
          updated_at?: string;
          value?: Json;
        };
        Relationships: [
          {
            foreignKeyName: 'client_settings_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      client_sites: {
        Row: {
          client_id: string;
          created_at: string;
          domain: string;
          id: string;
          label: string;
          position: number;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          domain: string;
          id?: string;
          label?: string;
          position?: number;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          domain?: string;
          id?: string;
          label?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'client_sites_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      client_topics: {
        Row: {
          client_id: string;
          created_at: string;
          id: string;
          keyword_count: number;
          name: string;
          position: number;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          id?: string;
          keyword_count?: number;
          name: string;
          position?: number;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          id?: string;
          keyword_count?: number;
          name?: string;
          position?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'client_topics_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      clients: {
        Row: {
          ai_share: number;
          attention_level: number;
          created_at: string;
          health_score: number;
          id: string;
          industry: string;
          markets: string[];
          name: string;
          page_one_keywords: number;
          position: number;
          primary_domain: string | null;
          sites_count: number;
          slug: string;
          status_note: string;
          updated_at: string;
          visibility_change: number;
          visibility_score: number;
          workspace_id: string;
        };
        Insert: {
          ai_share?: number;
          attention_level?: number;
          created_at?: string;
          health_score?: number;
          id?: string;
          industry?: string;
          markets?: string[];
          name: string;
          page_one_keywords?: number;
          position?: number;
          primary_domain?: string | null;
          sites_count?: number;
          slug?: string;
          status_note?: string;
          updated_at?: string;
          visibility_change?: number;
          visibility_score?: number;
          workspace_id: string;
        };
        Update: {
          ai_share?: number;
          attention_level?: number;
          created_at?: string;
          health_score?: number;
          id?: string;
          industry?: string;
          markets?: string[];
          name?: string;
          page_one_keywords?: number;
          position?: number;
          primary_domain?: string | null;
          sites_count?: number;
          slug?: string;
          status_note?: string;
          updated_at?: string;
          visibility_change?: number;
          visibility_score?: number;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'clients_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      content_items: {
        Row: {
          body_html: string | null;
          brief_outline: string[];
          brief_questions: string[];
          client_id: string;
          created_at: string;
          due_date: string | null;
          id: string;
          monthly_searches: number | null;
          owner_name: string;
          position: number;
          published_at: string | null;
          quality_score: number | null;
          slug: string;
          source: string;
          stage: Database['public']['Enums']['content_stage'];
          target_keyword: string;
          target_word_count: number;
          title: string;
          topic: string;
          updated_at: string;
        };
        Insert: {
          body_html?: string | null;
          brief_outline?: string[];
          brief_questions?: string[];
          client_id: string;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          monthly_searches?: number | null;
          owner_name?: string;
          position?: number;
          published_at?: string | null;
          quality_score?: number | null;
          slug?: string;
          source?: string;
          stage?: Database['public']['Enums']['content_stage'];
          target_keyword?: string;
          target_word_count?: number;
          title: string;
          topic?: string;
          updated_at?: string;
        };
        Update: {
          body_html?: string | null;
          brief_outline?: string[];
          brief_questions?: string[];
          client_id?: string;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          monthly_searches?: number | null;
          owner_name?: string;
          position?: number;
          published_at?: string | null;
          quality_score?: number | null;
          slug?: string;
          source?: string;
          stage?: Database['public']['Enums']['content_stage'];
          target_keyword?: string;
          target_word_count?: number;
          title?: string;
          topic?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'content_items_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      directory_listings: {
        Row: {
          checked_at: string;
          client_id: string;
          created_at: string;
          directory_key: string;
          fix_requested_at: string | null;
          id: string;
          issue: string;
          location_id: string;
          status: Database['public']['Enums']['citation_status'];
          updated_at: string;
        };
        Insert: {
          checked_at?: string;
          client_id: string;
          created_at?: string;
          directory_key: string;
          fix_requested_at?: string | null;
          id?: string;
          issue?: string;
          location_id: string;
          status: Database['public']['Enums']['citation_status'];
          updated_at?: string;
        };
        Update: {
          checked_at?: string;
          client_id?: string;
          created_at?: string;
          directory_key?: string;
          fix_requested_at?: string | null;
          id?: string;
          issue?: string;
          location_id?: string;
          status?: Database['public']['Enums']['citation_status'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'directory_listings_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'directory_listings_location_id_fkey';
            columns: ['location_id'];
            isOneToOne: false;
            referencedRelation: 'business_locations';
            referencedColumns: ['id'];
          },
        ];
      };
      google_connections: {
        Row: {
          connected_by: string | null;
          created_at: string;
          encrypted_refresh_token: string;
          google_email: string;
          id: string;
          last_error: string;
          scopes: string[];
          status: string;
          updated_at: string;
          workspace_id: string;
        };
        Insert: {
          connected_by?: string | null;
          created_at?: string;
          encrypted_refresh_token: string;
          google_email: string;
          id?: string;
          last_error?: string;
          scopes?: string[];
          status?: string;
          updated_at?: string;
          workspace_id: string;
        };
        Update: {
          connected_by?: string | null;
          created_at?: string;
          encrypted_refresh_token?: string;
          google_email?: string;
          id?: string;
          last_error?: string;
          scopes?: string[];
          status?: string;
          updated_at?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'google_connections_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      integrations: {
        Row: {
          connected: boolean;
          connected_at: string | null;
          provider_key: string;
          status_detail: string;
          updated_at: string;
          workspace_id: string;
        };
        Insert: {
          connected?: boolean;
          connected_at?: string | null;
          provider_key: string;
          status_detail?: string;
          updated_at?: string;
          workspace_id: string;
        };
        Update: {
          connected?: boolean;
          connected_at?: string | null;
          provider_key?: string;
          status_detail?: string;
          updated_at?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'integrations_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      mention_queries: {
        Row: {
          client_id: string;
          context_terms: string[];
          created_at: string;
          created_by: string | null;
          excluded_terms: string[];
          feed_urls: string[];
          id: string;
          is_active: boolean;
          last_error: string;
          last_polled_at: string | null;
          name: string;
          sources: string[];
          terms: string[];
          updated_at: string;
        };
        Insert: {
          client_id: string;
          context_terms?: string[];
          created_at?: string;
          created_by?: string | null;
          excluded_terms?: string[];
          feed_urls?: string[];
          id?: string;
          is_active?: boolean;
          last_error?: string;
          last_polled_at?: string | null;
          name: string;
          sources?: string[];
          terms: string[];
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          context_terms?: string[];
          created_at?: string;
          created_by?: string | null;
          excluded_terms?: string[];
          feed_urls?: string[];
          id?: string;
          is_active?: boolean;
          last_error?: string;
          last_polled_at?: string | null;
          name?: string;
          sources?: string[];
          terms?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'mention_queries_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      mentions: {
        Row: {
          author: string;
          client_id: string;
          discovered_at: string;
          domain: string;
          has_link: boolean | null;
          id: string;
          language: string;
          published_at: string | null;
          query_id: string;
          reach: number | null;
          snippet: string;
          source: string;
          status: string;
          title: string;
          updated_at: string;
          url: string;
          url_hash: string;
        };
        Insert: {
          author?: string;
          client_id: string;
          discovered_at?: string;
          domain?: string;
          has_link?: boolean | null;
          id?: string;
          language?: string;
          published_at?: string | null;
          query_id: string;
          reach?: number | null;
          snippet?: string;
          source: string;
          status?: string;
          title?: string;
          updated_at?: string;
          url: string;
          url_hash: string;
        };
        Update: {
          author?: string;
          client_id?: string;
          discovered_at?: string;
          domain?: string;
          has_link?: boolean | null;
          id?: string;
          language?: string;
          published_at?: string | null;
          query_id?: string;
          reach?: number | null;
          snippet?: string;
          source?: string;
          status?: string;
          title?: string;
          updated_at?: string;
          url?: string;
          url_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'mentions_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'mentions_query_id_fkey';
            columns: ['query_id'];
            isOneToOne: false;
            referencedRelation: 'mention_queries';
            referencedColumns: ['id'];
          },
        ];
      };
      notification_reads: {
        Row: {
          notification_id: string;
          read_at: string;
          user_id: string;
        };
        Insert: {
          notification_id: string;
          read_at?: string;
          user_id: string;
        };
        Update: {
          notification_id?: string;
          read_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notification_reads_notification_id_fkey';
            columns: ['notification_id'];
            isOneToOne: false;
            referencedRelation: 'notifications';
            referencedColumns: ['id'];
          },
        ];
      };
      notifications: {
        Row: {
          accent: string;
          client_id: string | null;
          created_at: string;
          id: string;
          source_label: string;
          target_screen: Database['public']['Enums']['app_screen'];
          title: string;
          workspace_id: string;
        };
        Insert: {
          accent?: string;
          client_id?: string | null;
          created_at?: string;
          id?: string;
          source_label?: string;
          target_screen?: Database['public']['Enums']['app_screen'];
          title: string;
          workspace_id: string;
        };
        Update: {
          accent?: string;
          client_id?: string | null;
          created_at?: string;
          id?: string;
          source_label?: string;
          target_screen?: Database['public']['Enums']['app_screen'];
          title?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      outreach_prospects: {
        Row: {
          authority: number;
          campaign_name: string;
          client_id: string;
          contact: string;
          created_at: string;
          domain: string;
          id: string;
          last_activity: string;
          last_activity_at: string;
          position: number;
          stage: Database['public']['Enums']['outreach_stage'];
          updated_at: string;
        };
        Insert: {
          authority?: number;
          campaign_name?: string;
          client_id: string;
          contact?: string;
          created_at?: string;
          domain: string;
          id?: string;
          last_activity?: string;
          last_activity_at?: string;
          position?: number;
          stage?: Database['public']['Enums']['outreach_stage'];
          updated_at?: string;
        };
        Update: {
          authority?: number;
          campaign_name?: string;
          client_id?: string;
          contact?: string;
          created_at?: string;
          domain?: string;
          id?: string;
          last_activity?: string;
          last_activity_at?: string;
          position?: number;
          stage?: Database['public']['Enums']['outreach_stage'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'outreach_prospects_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          job_title: string;
          last_seen_at: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          full_name?: string;
          job_title?: string;
          last_seen_at?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          job_title?: string;
          last_seen_at?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      report_deliveries: {
        Row: {
          client_id: string;
          created_at: string;
          detail: string;
          format: Database['public']['Enums']['report_format'];
          id: string;
          provider_message_id: string | null;
          recipients: string[];
          report_id: string | null;
          schedule_id: string | null;
          sent_at: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          detail?: string;
          format: Database['public']['Enums']['report_format'];
          id?: string;
          provider_message_id?: string | null;
          recipients?: string[];
          report_id?: string | null;
          schedule_id?: string | null;
          sent_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          detail?: string;
          format?: Database['public']['Enums']['report_format'];
          id?: string;
          provider_message_id?: string | null;
          recipients?: string[];
          report_id?: string | null;
          schedule_id?: string | null;
          sent_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'report_deliveries_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'report_deliveries_report_id_fkey';
            columns: ['report_id'];
            isOneToOne: false;
            referencedRelation: 'reports';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'report_deliveries_schedule_id_fkey';
            columns: ['schedule_id'];
            isOneToOne: false;
            referencedRelation: 'report_schedules';
            referencedColumns: ['id'];
          },
        ];
      };
      report_schedules: {
        Row: {
          cadence: Database['public']['Enums']['report_cadence'];
          client_id: string;
          created_at: string;
          format: Database['public']['Enums']['report_format'];
          id: string;
          is_paused: boolean;
          last_sent_at: string | null;
          next_send_at: string | null;
          position: number;
          recipients: string[];
          updated_at: string;
        };
        Insert: {
          cadence?: Database['public']['Enums']['report_cadence'];
          client_id: string;
          created_at?: string;
          format?: Database['public']['Enums']['report_format'];
          id?: string;
          is_paused?: boolean;
          last_sent_at?: string | null;
          next_send_at?: string | null;
          position?: number;
          recipients?: string[];
          updated_at?: string;
        };
        Update: {
          cadence?: Database['public']['Enums']['report_cadence'];
          client_id?: string;
          created_at?: string;
          format?: Database['public']['Enums']['report_format'];
          id?: string;
          is_paused?: boolean;
          last_sent_at?: string | null;
          next_send_at?: string | null;
          position?: number;
          recipients?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'report_schedules_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      report_shares: {
        Row: {
          client_id: string;
          created_at: string;
          created_by: string | null;
          expires_at: string | null;
          has_password: boolean | null;
          id: string;
          last_viewed_at: string | null;
          password_hash: string | null;
          report_id: string;
          revoked_at: string | null;
          token_hash: string;
          token_hint: string;
          updated_at: string;
          view_count: number;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          has_password?: boolean | null;
          id?: string;
          last_viewed_at?: string | null;
          password_hash?: string | null;
          report_id: string;
          revoked_at?: string | null;
          token_hash: string;
          token_hint: string;
          updated_at?: string;
          view_count?: number;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string | null;
          has_password?: boolean | null;
          id?: string;
          last_viewed_at?: string | null;
          password_hash?: string | null;
          report_id?: string;
          revoked_at?: string | null;
          token_hash?: string;
          token_hint?: string;
          updated_at?: string;
          view_count?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'report_shares_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'report_shares_report_id_fkey';
            columns: ['report_id'];
            isOneToOne: false;
            referencedRelation: 'reports';
            referencedColumns: ['id'];
          },
        ];
      };
      reports: {
        Row: {
          approved_at: string | null;
          approved_by: string | null;
          client_id: string;
          comparison: Database['public']['Enums']['report_comparison'];
          created_at: string;
          id: string;
          narrative: string | null;
          next_steps: string[];
          open_count: number;
          period: string;
          period_end: string | null;
          period_start: string | null;
          scheduled_for: string | null;
          sections: string[];
          sent_at: string | null;
          snapshot: Json | null;
          status: Database['public']['Enums']['report_status'];
          title: string;
          updated_at: string;
          white_label: boolean;
          writing_style: Database['public']['Enums']['report_writing_style'];
        };
        Insert: {
          approved_at?: string | null;
          approved_by?: string | null;
          client_id: string;
          comparison?: Database['public']['Enums']['report_comparison'];
          created_at?: string;
          id?: string;
          narrative?: string | null;
          next_steps?: string[];
          open_count?: number;
          period?: string;
          period_end?: string | null;
          period_start?: string | null;
          scheduled_for?: string | null;
          sections?: string[];
          sent_at?: string | null;
          snapshot?: Json | null;
          status?: Database['public']['Enums']['report_status'];
          title: string;
          updated_at?: string;
          white_label?: boolean;
          writing_style?: Database['public']['Enums']['report_writing_style'];
        };
        Update: {
          approved_at?: string | null;
          approved_by?: string | null;
          client_id?: string;
          comparison?: Database['public']['Enums']['report_comparison'];
          created_at?: string;
          id?: string;
          narrative?: string | null;
          next_steps?: string[];
          open_count?: number;
          period?: string;
          period_end?: string | null;
          period_start?: string | null;
          scheduled_for?: string | null;
          sections?: string[];
          sent_at?: string | null;
          snapshot?: Json | null;
          status?: Database['public']['Enums']['report_status'];
          title?: string;
          updated_at?: string;
          white_label?: boolean;
          writing_style?: Database['public']['Enums']['report_writing_style'];
        };
        Relationships: [
          {
            foreignKeyName: 'reports_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      review_reply_rules: {
        Row: {
          action: Database['public']['Enums']['reply_action'];
          client_id: string;
          created_at: string;
          delay: Database['public']['Enums']['reply_delay'];
          enabled: boolean;
          id: string;
          keywords: string[];
          name: string;
          platforms: string[];
          position: number;
          replies_sent: number;
          star_ratings: number[];
          tone: Database['public']['Enums']['reply_tone'];
          updated_at: string;
        };
        Insert: {
          action?: Database['public']['Enums']['reply_action'];
          client_id: string;
          created_at?: string;
          delay?: Database['public']['Enums']['reply_delay'];
          enabled?: boolean;
          id?: string;
          keywords?: string[];
          name: string;
          platforms?: string[];
          position?: number;
          replies_sent?: number;
          star_ratings?: number[];
          tone?: Database['public']['Enums']['reply_tone'];
          updated_at?: string;
        };
        Update: {
          action?: Database['public']['Enums']['reply_action'];
          client_id?: string;
          created_at?: string;
          delay?: Database['public']['Enums']['reply_delay'];
          enabled?: boolean;
          id?: string;
          keywords?: string[];
          name?: string;
          platforms?: string[];
          position?: number;
          replies_sent?: number;
          star_ratings?: number[];
          tone?: Database['public']['Enums']['reply_tone'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'review_reply_rules_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      review_request_campaigns: {
        Row: {
          channel: Database['public']['Enums']['review_request_channel'];
          clicked_count: number;
          client_id: string;
          created_at: string;
          id: string;
          message: string;
          name: string;
          opened_count: number;
          reviews_gained: number;
          send_timing: Database['public']['Enums']['review_request_timing'];
          sent_count: number;
          status: Database['public']['Enums']['review_request_status'];
          updated_at: string;
        };
        Insert: {
          channel?: Database['public']['Enums']['review_request_channel'];
          clicked_count?: number;
          client_id: string;
          created_at?: string;
          id?: string;
          message: string;
          name: string;
          opened_count?: number;
          reviews_gained?: number;
          send_timing?: Database['public']['Enums']['review_request_timing'];
          sent_count?: number;
          status?: Database['public']['Enums']['review_request_status'];
          updated_at?: string;
        };
        Update: {
          channel?: Database['public']['Enums']['review_request_channel'];
          clicked_count?: number;
          client_id?: string;
          created_at?: string;
          id?: string;
          message?: string;
          name?: string;
          opened_count?: number;
          reviews_gained?: number;
          send_timing?: Database['public']['Enums']['review_request_timing'];
          sent_count?: number;
          status?: Database['public']['Enums']['review_request_status'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'review_request_campaigns_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      reviews: {
        Row: {
          author_name: string;
          body: string;
          client_id: string;
          created_at: string;
          draft_reply: string | null;
          draft_submitted_at: string | null;
          id: string;
          location_id: string | null;
          platform: string;
          posted_at: string;
          rating: number;
          replied_at: string | null;
          reply_text: string | null;
          updated_at: string;
        };
        Insert: {
          author_name: string;
          body?: string;
          client_id: string;
          created_at?: string;
          draft_reply?: string | null;
          draft_submitted_at?: string | null;
          id?: string;
          location_id?: string | null;
          platform?: string;
          posted_at: string;
          rating: number;
          replied_at?: string | null;
          reply_text?: string | null;
          updated_at?: string;
        };
        Update: {
          author_name?: string;
          body?: string;
          client_id?: string;
          created_at?: string;
          draft_reply?: string | null;
          draft_submitted_at?: string | null;
          id?: string;
          location_id?: string | null;
          platform?: string;
          posted_at?: string;
          rating?: number;
          replied_at?: string | null;
          reply_text?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reviews_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'reviews_location_id_fkey';
            columns: ['location_id'];
            isOneToOne: false;
            referencedRelation: 'business_locations';
            referencedColumns: ['id'];
          },
        ];
      };
      server_log_analyses: {
        Row: {
          client_id: string;
          created_at: string;
          created_by: string | null;
          failure_reason: string;
          file_bytes: number;
          file_name: string;
          file_path: string;
          file_removed: boolean;
          finished_at: string | null;
          id: string;
          parsed_lines: number;
          period_end: string | null;
          period_start: string | null;
          source_url: string;
          status: string;
          summary: Json | null;
          total_lines: number;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          failure_reason?: string;
          file_bytes: number;
          file_name: string;
          file_path: string;
          file_removed?: boolean;
          finished_at?: string | null;
          id?: string;
          parsed_lines?: number;
          period_end?: string | null;
          period_start?: string | null;
          source_url: string;
          status?: string;
          summary?: Json | null;
          total_lines?: number;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          failure_reason?: string;
          file_bytes?: number;
          file_name?: string;
          file_path?: string;
          file_removed?: boolean;
          finished_at?: string | null;
          id?: string;
          parsed_lines?: number;
          period_end?: string | null;
          period_start?: string | null;
          source_url?: string;
          status?: string;
          summary?: Json | null;
          total_lines?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'server_log_analyses_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      site_audit_checks: {
        Row: {
          affected_count: number;
          audit_id: string;
          category: string;
          check_key: string;
          client_id: string;
          severity: string;
        };
        Insert: {
          affected_count: number;
          audit_id: string;
          category: string;
          check_key: string;
          client_id: string;
          severity: string;
        };
        Update: {
          affected_count?: number;
          audit_id?: string;
          category?: string;
          check_key?: string;
          client_id?: string;
          severity?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'site_audit_checks_audit_id_fkey';
            columns: ['audit_id'];
            isOneToOne: false;
            referencedRelation: 'site_audits';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'site_audit_checks_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      site_audit_findings: {
        Row: {
          audit_id: string;
          check_key: string;
          client_id: string;
          detail: string;
          id: number;
          url: string;
        };
        Insert: {
          audit_id: string;
          check_key: string;
          client_id: string;
          detail?: string;
          id?: never;
          url: string;
        };
        Update: {
          audit_id?: string;
          check_key?: string;
          client_id?: string;
          detail?: string;
          id?: never;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'site_audit_findings_audit_id_fkey';
            columns: ['audit_id'];
            isOneToOne: false;
            referencedRelation: 'site_audits';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'site_audit_findings_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      site_audit_page_speed: {
        Row: {
          audit_id: string;
          client_id: string;
          error: string;
          field: Json;
          lab: Json;
          opportunities: Json;
          performance_score: number | null;
          strategy: string;
          url: string;
        };
        Insert: {
          audit_id: string;
          client_id: string;
          error?: string;
          field?: Json;
          lab?: Json;
          opportunities?: Json;
          performance_score?: number | null;
          strategy: string;
          url: string;
        };
        Update: {
          audit_id?: string;
          client_id?: string;
          error?: string;
          field?: Json;
          lab?: Json;
          opportunities?: Json;
          performance_score?: number | null;
          strategy?: string;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'site_audit_page_speed_audit_id_fkey';
            columns: ['audit_id'];
            isOneToOne: false;
            referencedRelation: 'site_audits';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'site_audit_page_speed_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      site_audit_pages: {
        Row: {
          audit_id: string;
          canonical_url: string;
          client_id: string;
          content_type: string;
          depth: number | null;
          error_count: number;
          h1: string;
          html_bytes: number;
          inlinks: number;
          is_indexable: boolean;
          meta_description: string;
          notice_count: number;
          outlinks: number;
          redirect_url: string;
          response_ms: number;
          status_code: number;
          title: string;
          url: string;
          warning_count: number;
          word_count: number;
        };
        Insert: {
          audit_id: string;
          canonical_url?: string;
          client_id: string;
          content_type?: string;
          depth?: number | null;
          error_count?: number;
          h1?: string;
          html_bytes?: number;
          inlinks?: number;
          is_indexable?: boolean;
          meta_description?: string;
          notice_count?: number;
          outlinks?: number;
          redirect_url?: string;
          response_ms?: number;
          status_code: number;
          title?: string;
          url: string;
          warning_count?: number;
          word_count?: number;
        };
        Update: {
          audit_id?: string;
          canonical_url?: string;
          client_id?: string;
          content_type?: string;
          depth?: number | null;
          error_count?: number;
          h1?: string;
          html_bytes?: number;
          inlinks?: number;
          is_indexable?: boolean;
          meta_description?: string;
          notice_count?: number;
          outlinks?: number;
          redirect_url?: string;
          response_ms?: number;
          status_code?: number;
          title?: string;
          url?: string;
          warning_count?: number;
          word_count?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'site_audit_pages_audit_id_fkey';
            columns: ['audit_id'];
            isOneToOne: false;
            referencedRelation: 'site_audits';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'site_audit_pages_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      site_audit_settings: {
        Row: {
          check_external_links: boolean;
          client_id: string;
          crawl_delay_ms: number;
          created_at: string;
          exclude_patterns: string[];
          ignored_checks: string[];
          include_patterns: string[];
          include_subdomains: boolean;
          max_depth: number;
          max_pages: number;
          next_run_at: string | null;
          render_javascript: boolean;
          respect_robots: boolean;
          schedule: string;
          start_url: string;
          updated_at: string;
          user_agent: string;
        };
        Insert: {
          check_external_links?: boolean;
          client_id: string;
          crawl_delay_ms?: number;
          created_at?: string;
          exclude_patterns?: string[];
          ignored_checks?: string[];
          include_patterns?: string[];
          include_subdomains?: boolean;
          max_depth?: number;
          max_pages?: number;
          next_run_at?: string | null;
          render_javascript?: boolean;
          respect_robots?: boolean;
          schedule?: string;
          start_url: string;
          updated_at?: string;
          user_agent?: string;
        };
        Update: {
          check_external_links?: boolean;
          client_id?: string;
          crawl_delay_ms?: number;
          created_at?: string;
          exclude_patterns?: string[];
          ignored_checks?: string[];
          include_patterns?: string[];
          include_subdomains?: boolean;
          max_depth?: number;
          max_pages?: number;
          next_run_at?: string | null;
          render_javascript?: boolean;
          respect_robots?: boolean;
          schedule?: string;
          start_url?: string;
          updated_at?: string;
          user_agent?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'site_audit_settings_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: true;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      site_audits: {
        Row: {
          category_scores: Json;
          client_id: string;
          created_at: string;
          error_count: number;
          failure_reason: string;
          finished_at: string | null;
          health_score: number | null;
          id: string;
          last_progress_at: string;
          notice_count: number;
          page_speed_note: string;
          page_speed_status: string;
          pages_crawled: number;
          pages_discovered: number;
          progress_message: string;
          settings: Json;
          started_at: string;
          started_by: string | null;
          status: string;
          stopped_early_reason: string;
          trigger: string;
          warning_count: number;
          worker_token_expires_at: string | null;
          worker_token_hash: string | null;
        };
        Insert: {
          category_scores?: Json;
          client_id: string;
          created_at?: string;
          error_count?: number;
          failure_reason?: string;
          finished_at?: string | null;
          health_score?: number | null;
          id?: string;
          last_progress_at?: string;
          notice_count?: number;
          page_speed_note?: string;
          page_speed_status?: string;
          pages_crawled?: number;
          pages_discovered?: number;
          progress_message?: string;
          settings: Json;
          started_at?: string;
          started_by?: string | null;
          status?: string;
          stopped_early_reason?: string;
          trigger: string;
          warning_count?: number;
          worker_token_expires_at?: string | null;
          worker_token_hash?: string | null;
        };
        Update: {
          category_scores?: Json;
          client_id?: string;
          created_at?: string;
          error_count?: number;
          failure_reason?: string;
          finished_at?: string | null;
          health_score?: number | null;
          id?: string;
          last_progress_at?: string;
          notice_count?: number;
          page_speed_note?: string;
          page_speed_status?: string;
          pages_crawled?: number;
          pages_discovered?: number;
          progress_message?: string;
          settings?: Json;
          started_at?: string;
          started_by?: string | null;
          status?: string;
          stopped_early_reason?: string;
          trigger?: string;
          warning_count?: number;
          worker_token_expires_at?: string | null;
          worker_token_hash?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'site_audits_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      site_issues: {
        Row: {
          affected_pages: number;
          client_id: string;
          created_at: string;
          effort_label: string;
          explanation: string;
          fix_snippet: string;
          fix_steps: string[];
          health_points: number;
          id: string;
          issue_key: string;
          location: string;
          monthly_visits_at_risk: number;
          position: number;
          sample_urls: string[];
          severity: Database['public']['Enums']['issue_severity'];
          status: Database['public']['Enums']['issue_status'];
          technical_name: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          affected_pages?: number;
          client_id: string;
          created_at?: string;
          effort_label?: string;
          explanation?: string;
          fix_snippet?: string;
          fix_steps?: string[];
          health_points?: number;
          id?: string;
          issue_key: string;
          location?: string;
          monthly_visits_at_risk?: number;
          position?: number;
          sample_urls?: string[];
          severity: Database['public']['Enums']['issue_severity'];
          status?: Database['public']['Enums']['issue_status'];
          technical_name?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          affected_pages?: number;
          client_id?: string;
          created_at?: string;
          effort_label?: string;
          explanation?: string;
          fix_snippet?: string;
          fix_steps?: string[];
          health_points?: number;
          id?: string;
          issue_key?: string;
          location?: string;
          monthly_visits_at_risk?: number;
          position?: number;
          sample_urls?: string[];
          severity?: Database['public']['Enums']['issue_severity'];
          status?: Database['public']['Enums']['issue_status'];
          technical_name?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'site_issues_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      social_accounts: {
        Row: {
          client_id: string;
          connected_by: string | null;
          created_at: string;
          external_id: string;
          id: string;
          last_error: string;
          name: string;
          network: string;
          picture_url: string;
          sealed_token: string;
          status: string;
          token_expires_at: string | null;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          connected_by?: string | null;
          created_at?: string;
          external_id: string;
          id?: string;
          last_error?: string;
          name: string;
          network: string;
          picture_url?: string;
          sealed_token: string;
          status?: string;
          token_expires_at?: string | null;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          connected_by?: string | null;
          created_at?: string;
          external_id?: string;
          id?: string;
          last_error?: string;
          name?: string;
          network?: string;
          picture_url?: string;
          sealed_token?: string;
          status?: string;
          token_expires_at?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'social_accounts_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      social_post_targets: {
        Row: {
          account_id: string;
          attempts: number;
          body: string;
          client_id: string;
          created_at: string;
          error: string;
          external_post_id: string;
          external_url: string;
          id: string;
          image_url: string;
          link_url: string;
          post_id: string;
          published_at: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          account_id: string;
          attempts?: number;
          body?: string;
          client_id: string;
          created_at?: string;
          error?: string;
          external_post_id?: string;
          external_url?: string;
          id?: string;
          image_url?: string;
          link_url?: string;
          post_id: string;
          published_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          account_id?: string;
          attempts?: number;
          body?: string;
          client_id?: string;
          created_at?: string;
          error?: string;
          external_post_id?: string;
          external_url?: string;
          id?: string;
          image_url?: string;
          link_url?: string;
          post_id?: string;
          published_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'social_post_targets_account_id_fkey';
            columns: ['account_id'];
            isOneToOne: false;
            referencedRelation: 'social_accounts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'social_post_targets_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'social_post_targets_post_id_fkey';
            columns: ['post_id'];
            isOneToOne: false;
            referencedRelation: 'social_posts';
            referencedColumns: ['id'];
          },
        ];
      };
      social_posts: {
        Row: {
          client_id: string;
          created_at: string;
          created_by: string | null;
          id: string;
          published_at: string | null;
          review_note: string;
          reviewed_at: string | null;
          reviewed_by_name: string;
          scheduled_at: string | null;
          status: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          published_at?: string | null;
          review_note?: string;
          reviewed_at?: string | null;
          reviewed_by_name?: string;
          scheduled_at?: string | null;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          published_at?: string | null;
          review_note?: string;
          reviewed_at?: string | null;
          reviewed_by_name?: string;
          scheduled_at?: string | null;
          status?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'social_posts_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      social_review_links: {
        Row: {
          client_id: string;
          created_at: string;
          created_by: string | null;
          expires_at: string;
          id: string;
          post_id: string;
          token_hash: string;
          token_hint: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          expires_at: string;
          id?: string;
          post_id: string;
          token_hash: string;
          token_hint: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string;
          id?: string;
          post_id?: string;
          token_hash?: string;
          token_hint?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'social_review_links_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'social_review_links_post_id_fkey';
            columns: ['post_id'];
            isOneToOne: false;
            referencedRelation: 'social_posts';
            referencedColumns: ['id'];
          },
        ];
      };
      tasks: {
        Row: {
          area: Database['public']['Enums']['app_screen'];
          assignee_name: string;
          client_id: string;
          completed_at: string | null;
          created_at: string;
          created_by: string | null;
          due_date: string | null;
          id: string;
          position: number;
          priority: Database['public']['Enums']['task_priority'];
          title: string;
          updated_at: string;
        };
        Insert: {
          area: Database['public']['Enums']['app_screen'];
          assignee_name?: string;
          client_id: string;
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          due_date?: string | null;
          id?: string;
          position?: number;
          priority?: Database['public']['Enums']['task_priority'];
          title: string;
          updated_at?: string;
        };
        Update: {
          area?: Database['public']['Enums']['app_screen'];
          assignee_name?: string;
          client_id?: string;
          completed_at?: string | null;
          created_at?: string;
          created_by?: string | null;
          due_date?: string | null;
          id?: string;
          position?: number;
          priority?: Database['public']['Enums']['task_priority'];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'tasks_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      team_member_clients: {
        Row: {
          client_id: string;
          team_member_id: string;
        };
        Insert: {
          client_id: string;
          team_member_id: string;
        };
        Update: {
          client_id?: string;
          team_member_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'team_member_clients_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'team_member_clients_team_member_id_fkey';
            columns: ['team_member_id'];
            isOneToOne: false;
            referencedRelation: 'team_members';
            referencedColumns: ['id'];
          },
        ];
      };
      team_members: {
        Row: {
          client_scope: Database['public']['Enums']['client_scope'];
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          invited_at: string;
          last_active_at: string | null;
          position: number;
          role: Database['public']['Enums']['workspace_role'];
          status: Database['public']['Enums']['team_member_status'];
          updated_at: string;
          user_id: string | null;
          workspace_id: string;
        };
        Insert: {
          client_scope?: Database['public']['Enums']['client_scope'];
          created_at?: string;
          email: string;
          full_name: string;
          id?: string;
          invited_at?: string;
          last_active_at?: string | null;
          position?: number;
          role?: Database['public']['Enums']['workspace_role'];
          status?: Database['public']['Enums']['team_member_status'];
          updated_at?: string;
          user_id?: string | null;
          workspace_id: string;
        };
        Update: {
          client_scope?: Database['public']['Enums']['client_scope'];
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          invited_at?: string;
          last_active_at?: string | null;
          position?: number;
          role?: Database['public']['Enums']['workspace_role'];
          status?: Database['public']['Enums']['team_member_status'];
          updated_at?: string;
          user_id?: string | null;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'team_members_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      topic_maps: {
        Row: {
          client_id: string;
          created_at: string;
          created_by: string | null;
          id: string;
          nodes: Json;
          seed: string;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          nodes: Json;
          seed: string;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          nodes?: Json;
          seed?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'topic_maps_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      tracked_keywords: {
        Row: {
          client_id: string;
          created_at: string;
          device: Database['public']['Enums']['tracking_device'];
          frequency: Database['public']['Enums']['check_frequency'];
          id: string;
          keyword: string;
          location: string;
          position: number;
          tags: string[];
          updated_at: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          device?: Database['public']['Enums']['tracking_device'];
          frequency?: Database['public']['Enums']['check_frequency'];
          id?: string;
          keyword: string;
          location?: string;
          position?: number;
          tags?: string[];
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          device?: Database['public']['Enums']['tracking_device'];
          frequency?: Database['public']['Enums']['check_frequency'];
          id?: string;
          keyword?: string;
          location?: string;
          position?: number;
          tags?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'tracked_keywords_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
        ];
      };
      user_settings: {
        Row: {
          key: string;
          updated_at: string;
          user_id: string;
          value: Json;
        };
        Insert: {
          key: string;
          updated_at?: string;
          user_id: string;
          value: Json;
        };
        Update: {
          key?: string;
          updated_at?: string;
          user_id?: string;
          value?: Json;
        };
        Relationships: [];
      };
      workspace_datasets: {
        Row: {
          data: Json;
          key: string;
          refreshed_at: string;
          source: string;
          workspace_id: string;
        };
        Insert: {
          data: Json;
          key: string;
          refreshed_at?: string;
          source?: string;
          workspace_id: string;
        };
        Update: {
          data?: Json;
          key?: string;
          refreshed_at?: string;
          source?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'workspace_datasets_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      workspace_members: {
        Row: {
          client_scope: Database['public']['Enums']['client_scope'];
          created_at: string;
          role: Database['public']['Enums']['workspace_role'];
          updated_at: string;
          user_id: string;
          workspace_id: string;
        };
        Insert: {
          client_scope?: Database['public']['Enums']['client_scope'];
          created_at?: string;
          role?: Database['public']['Enums']['workspace_role'];
          updated_at?: string;
          user_id: string;
          workspace_id: string;
        };
        Update: {
          client_scope?: Database['public']['Enums']['client_scope'];
          created_at?: string;
          role?: Database['public']['Enums']['workspace_role'];
          updated_at?: string;
          user_id?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'workspace_members_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      workspace_settings: {
        Row: {
          key: string;
          updated_at: string;
          value: Json;
          workspace_id: string;
        };
        Insert: {
          key: string;
          updated_at?: string;
          value: Json;
          workspace_id: string;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: Json;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'workspace_settings_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      workspace_subscriptions: {
        Row: {
          cancel_at_period_end: boolean;
          created_at: string;
          current_period_end: string | null;
          extra_seats: number;
          last_event_at: string | null;
          plan: string;
          status: string;
          stripe_customer_id: string;
          stripe_subscription_id: string | null;
          updated_at: string;
          workspace_id: string;
        };
        Insert: {
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          extra_seats?: number;
          last_event_at?: string | null;
          plan?: string;
          status?: string;
          stripe_customer_id: string;
          stripe_subscription_id?: string | null;
          updated_at?: string;
          workspace_id: string;
        };
        Update: {
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          extra_seats?: number;
          last_event_at?: string | null;
          plan?: string;
          status?: string;
          stripe_customer_id?: string;
          stripe_subscription_id?: string | null;
          updated_at?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'workspace_subscriptions_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: true;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      workspaces: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          plan: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          plan?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          plan?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      api_client_keywords: {
        Args: { p_client_id: string; p_key_hash: string };
        Returns: Json;
      };
      api_clients: {
        Args: { p_key_hash: string };
        Returns: Json;
      };
      can_edit_client: {
        Args: { p_client_id: string };
        Returns: boolean;
      };
      cancel_site_audit: {
        Args: { p_audit_id: string };
        Returns: undefined;
      };
      claim_scheduled_site_audit: {
        Args: { p_job_secret: string };
        Returns: {
          audit_id: string;
          settings: Json;
          worker_token: string;
        }[];
      };
      create_citation_campaign: {
        Args: {
          p_campaign_type: Database['public']['Enums']['citation_campaign_type'];
          p_client_id: string;
          p_directory_keys: string[];
          p_due_date?: string;
          p_location_id: string;
          p_name: string;
          p_owner_initials: string;
          p_status: Database['public']['Enums']['campaign_status'];
        };
        Returns: string;
      };
      create_client_project: {
        Args: {
          p_competitors: Json;
          p_industry: string;
          p_markets: string[];
          p_name: string;
          p_primary_domain: string;
          p_sites: Json;
          p_topics: Json;
          p_workspace_id: string;
        };
        Returns: string;
      };
      create_report_share: {
        Args: {
          p_expires_at?: string;
          p_password?: string;
          p_report_id: string;
          p_token_hash: string;
          p_token_hint: string;
        };
        Returns: string;
      };
      create_social_review_link: {
        Args: { p_post_id: string };
        Returns: string;
      };
      decide_agent_approval: {
        Args: { p_approval_id: string; p_approve: boolean };
        Returns: undefined;
      };
      google_connection_credentials: {
        Args: { p_connection_id: string };
        Returns: {
          encrypted_refresh_token: string;
          google_email: string;
          workspace_id: string;
        }[];
      };
      google_sync_credentials: {
        Args: { p_client_id: string; p_product: string };
        Returns: {
          connection_id: string;
          encrypted_refresh_token: string;
          google_email: string;
          property_id: string;
          workspace_id: string;
        }[];
      };
      job_apply_subscription_event: {
        Args: {
          p_cancel_at_period_end?: boolean;
          p_current_period_end?: string;
          p_customer_id: string;
          p_event_created: string;
          p_event_id: string;
          p_event_type: string;
          p_extra_seats: number;
          p_job_secret: string;
          p_plan: string;
          p_status: string;
          p_subscription_id: string;
          p_workspace_id: string;
        };
        Returns: boolean;
      };
      job_claim: {
        Args: {
          p_job_secret: string;
          p_kinds: string[];
          p_lease_seconds?: number;
          p_limit?: number;
          p_worker: string;
        };
        Returns: {
          attempts: number;
          client_id: string;
          id: string;
          kind: string;
          max_attempts: number;
          payload: Json;
          workspace_id: string;
        }[];
      };
      job_complete: {
        Args: {
          p_job_id: string;
          p_job_secret: string;
          p_result?: Json;
          p_worker: string;
        };
        Returns: boolean;
      };
      job_fail: {
        Args: {
          p_error: string;
          p_job_id: string;
          p_job_secret: string;
          p_retryable?: boolean;
          p_worker: string;
        };
        Returns: string;
      };
      job_finish_social_post: {
        Args: { p_job_id: string; p_job_secret: string; p_worker: string };
        Returns: string;
      };
      job_google_sync_targets: {
        Args: { p_job_secret: string; p_limit?: number };
        Returns: {
          client_id: string;
          connection_id: string;
          encrypted_refresh_token: string;
          google_email: string;
          product: string;
          property_id: string;
          tracked_keywords: string[];
          workspace_id: string;
        }[];
      };
      job_heartbeat: {
        Args: {
          p_job_id: string;
          p_job_secret: string;
          p_lease_seconds?: number;
          p_progress?: Json;
          p_worker: string;
        };
        Returns: boolean;
      };
      job_log_analysis_source: {
        Args: { p_job_id: string; p_job_secret: string; p_worker: string };
        Returns: {
          analysis_id: string;
          file_name: string;
          source_url: string;
        }[];
      };
      job_mark_google_connection_failed: {
        Args: { p_connection_id: string; p_error: string; p_job_secret: string };
        Returns: undefined;
      };
      job_mention_query: {
        Args: { p_job_id: string; p_job_secret: string; p_worker: string };
        Returns: Json;
      };
      job_queue_due_mention_polls: {
        Args: { p_job_secret: string };
        Returns: number;
      };
      job_queue_due_report_deliveries: {
        Args: { p_job_secret: string };
        Returns: number;
      };
      job_queue_due_social_posts: {
        Args: { p_job_secret: string };
        Returns: number;
      };
      job_queue_scheduled_site_audit: {
        Args: { p_job_secret: string };
        Returns: string;
      };
      job_record_report_delivery: {
        Args: {
          p_detail?: string;
          p_job_id: string;
          p_job_secret: string;
          p_provider_message_id?: string;
          p_status: string;
          p_worker: string;
        };
        Returns: undefined;
      };
      job_record_social_target: {
        Args: {
          p_account_needs_reconnect?: boolean;
          p_error?: string;
          p_external_post_id?: string;
          p_external_url?: string;
          p_job_id: string;
          p_job_secret: string;
          p_status: string;
          p_target_id: string;
          p_worker: string;
        };
        Returns: undefined;
      };
      job_report_delivery_details: {
        Args: { p_job_id: string; p_job_secret: string; p_worker: string };
        Returns: Json;
      };
      job_save_google_sync: {
        Args: {
          p_client_id: string;
          p_datasets: Json;
          p_error: string;
          p_job_secret: string;
          p_product: string;
        };
        Returns: undefined;
      };
      job_save_log_analysis: {
        Args: {
          p_failure: string;
          p_job_id: string;
          p_job_secret: string;
          p_parsed_lines?: number;
          p_period_end?: string;
          p_period_start?: string;
          p_status: string;
          p_summary?: Json;
          p_total_lines?: number;
          p_worker: string;
        };
        Returns: undefined;
      };
      job_save_mentions: {
        Args: {
          p_error?: string;
          p_job_id: string;
          p_job_secret: string;
          p_mentions: Json;
          p_worker: string;
        };
        Returns: number;
      };
      job_site_audit_handoff: {
        Args: { p_job_id: string; p_job_secret: string; p_worker: string };
        Returns: {
          audit_id: string;
          settings: Json;
          worker_token: string;
        }[];
      };
      job_social_publish_targets: {
        Args: { p_job_id: string; p_job_secret: string; p_worker: string };
        Returns: Json;
      };
      mark_log_file_removed: {
        Args: { p_analysis_id: string };
        Returns: undefined;
      };
      queue_log_analysis: {
        Args: {
          p_client_id: string;
          p_file_bytes: number;
          p_file_name: string;
          p_file_path: string;
          p_source_url: string;
        };
        Returns: string;
      };
      queue_site_audit_run: {
        Args: { p_audit_id: string };
        Returns: string;
      };
      save_google_connection: {
        Args: {
          p_email: string;
          p_encrypted_token: string;
          p_scopes: string[];
          p_workspace_id: string;
        };
        Returns: string;
      };
      save_social_accounts: {
        Args: { p_accounts: Json; p_client_id: string };
        Returns: number;
      };
      shared_report: {
        Args: { p_password?: string; p_token: string };
        Returns: Json;
      };
      site_audit_worker_fail: {
        Args: { p_audit_id: string; p_reason: string; p_token: string };
        Returns: undefined;
      };
      site_audit_worker_finish: {
        Args: { p_audit_id: string; p_summary: Json; p_token: string };
        Returns: undefined;
      };
      site_audit_worker_progress: {
        Args: {
          p_audit_id: string;
          p_message: string;
          p_pages_crawled: number;
          p_pages_discovered: number;
          p_token: string;
        };
        Returns: undefined;
      };
      site_audit_worker_save_checks: {
        Args: {
          p_audit_id: string;
          p_checks: Json;
          p_findings: Json;
          p_token: string;
        };
        Returns: undefined;
      };
      site_audit_worker_save_page_speed: {
        Args: {
          p_audit_id: string;
          p_note: string;
          p_results: Json;
          p_status: string;
          p_token: string;
        };
        Returns: undefined;
      };
      site_audit_worker_save_pages: {
        Args: { p_audit_id: string; p_pages: Json; p_token: string };
        Returns: undefined;
      };
      social_review: {
        Args: { p_token: string };
        Returns: Json;
      };
      social_review_decide: {
        Args: {
          p_comment?: string;
          p_decision: string;
          p_name: string;
          p_token: string;
        };
        Returns: string;
      };
      start_site_audit: {
        Args: { p_client_id: string };
        Returns: {
          audit_id: string;
          settings: Json;
          worker_token: string;
        }[];
      };
      workspace_seat_usage: {
        Args: { p_workspace_id: string };
        Returns: {
          seat_limit: number;
          seats_used: number;
        }[];
      };
    };
    Enums: {
      agent_mode: 'act' | 'ask_first' | 'suggest';
      ai_job: 'copilot' | 'research' | 'writing' | 'replies' | 'narratives' | 'agents';
      ai_provider: 'seofied' | 'claude' | 'openai' | 'perplexity' | 'gemini' | 'azure' | 'bedrock' | 'mistral';
      alert_severity: 'urgent' | 'high' | 'medium' | 'good_news';
      app_screen:
        | 'portfolio'
        | 'overview'
        | 'dashboard'
        | 'pages'
        | 'keywords'
        | 'topics'
        | 'rankings'
        | 'ai'
        | 'competitors'
        | 'mentions'
        | 'audit'
        | 'links'
        | 'ads'
        | 'local'
        | 'citations'
        | 'gbp'
        | 'tasks'
        | 'writer'
        | 'content'
        | 'social'
        | 'reports'
        | 'alerts'
        | 'agents'
        | 'analytics'
        | 'settings';
      approval_status: 'pending' | 'approved' | 'rejected';
      campaign_directory_status: 'draft' | 'submitted' | 'live';
      campaign_status: 'draft' | 'in_progress' | 'complete';
      check_frequency: 'daily' | 'weekly' | 'monthly';
      citation_campaign_type: 'build' | 'clean_up' | 'aggregators';
      citation_status: 'accurate' | 'pending' | 'inconsistent' | 'duplicate' | 'missing';
      client_scope: 'all' | 'selected';
      content_stage: 'idea' | 'brief_ready' | 'drafting' | 'in_review' | 'published';
      issue_severity: 'urgent' | 'high' | 'medium' | 'low';
      issue_status: 'open' | 'in_progress' | 'fixed' | 'ignored';
      listing_kind: 'clinic' | 'department' | 'practitioner';
      listing_status: 'verified' | 'pending_verification' | 'suspended';
      outreach_stage: 'prospect' | 'contacted' | 'replied' | 'negotiating' | 'won';
      post_call_to_action: 'book' | 'call' | 'learn_more';
      post_status: 'draft' | 'scheduled' | 'published';
      post_type: 'update' | 'offer' | 'event';
      reply_action: 'post_automatically' | 'draft_for_approval' | 'alert_and_draft';
      reply_delay: 'immediately' | 'one_hour' | 'two_hours' | 'four_hours' | 'next_business_morning';
      reply_tone: 'warm' | 'formal' | 'brief';
      report_cadence: 'weekly' | 'monthly' | 'quarterly';
      report_comparison: 'previous_period' | 'none';
      report_format: 'pdf' | 'live_link' | 'slides';
      report_status: 'draft' | 'approved' | 'scheduled' | 'sent';
      report_writing_style: 'concise' | 'detailed' | 'executive';
      review_request_channel: 'email' | 'sms';
      review_request_status: 'draft' | 'active' | 'paused';
      review_request_timing: 'two_hours_after_visit' | 'next_morning' | 'three_days_after_visit';
      task_priority: 'urgent' | 'high' | 'medium' | 'low';
      team_member_status: 'invited' | 'active' | 'suspended';
      tracking_device: 'desktop' | 'mobile' | 'both';
      workspace_role: 'client_viewer' | 'analyst' | 'strategist' | 'admin';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views']) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      agent_mode: ['act', 'ask_first', 'suggest'],
      ai_job: ['copilot', 'research', 'writing', 'replies', 'narratives', 'agents'],
      ai_provider: ['seofied', 'claude', 'openai', 'perplexity', 'gemini', 'azure', 'bedrock', 'mistral'],
      alert_severity: ['urgent', 'high', 'medium', 'good_news'],
      app_screen: [
        'portfolio',
        'overview',
        'dashboard',
        'pages',
        'keywords',
        'topics',
        'rankings',
        'ai',
        'competitors',
        'mentions',
        'audit',
        'links',
        'ads',
        'local',
        'citations',
        'gbp',
        'tasks',
        'writer',
        'content',
        'social',
        'reports',
        'alerts',
        'agents',
        'analytics',
        'settings',
      ],
      approval_status: ['pending', 'approved', 'rejected'],
      campaign_directory_status: ['draft', 'submitted', 'live'],
      campaign_status: ['draft', 'in_progress', 'complete'],
      check_frequency: ['daily', 'weekly', 'monthly'],
      citation_campaign_type: ['build', 'clean_up', 'aggregators'],
      citation_status: ['accurate', 'pending', 'inconsistent', 'duplicate', 'missing'],
      client_scope: ['all', 'selected'],
      content_stage: ['idea', 'brief_ready', 'drafting', 'in_review', 'published'],
      issue_severity: ['urgent', 'high', 'medium', 'low'],
      issue_status: ['open', 'in_progress', 'fixed', 'ignored'],
      listing_kind: ['clinic', 'department', 'practitioner'],
      listing_status: ['verified', 'pending_verification', 'suspended'],
      outreach_stage: ['prospect', 'contacted', 'replied', 'negotiating', 'won'],
      post_call_to_action: ['book', 'call', 'learn_more'],
      post_status: ['draft', 'scheduled', 'published'],
      post_type: ['update', 'offer', 'event'],
      reply_action: ['post_automatically', 'draft_for_approval', 'alert_and_draft'],
      reply_delay: ['immediately', 'one_hour', 'two_hours', 'four_hours', 'next_business_morning'],
      reply_tone: ['warm', 'formal', 'brief'],
      report_cadence: ['weekly', 'monthly', 'quarterly'],
      report_comparison: ['previous_period', 'none'],
      report_format: ['pdf', 'live_link', 'slides'],
      report_status: ['draft', 'approved', 'scheduled', 'sent'],
      report_writing_style: ['concise', 'detailed', 'executive'],
      review_request_channel: ['email', 'sms'],
      review_request_status: ['draft', 'active', 'paused'],
      review_request_timing: ['two_hours_after_visit', 'next_morning', 'three_days_after_visit'],
      task_priority: ['urgent', 'high', 'medium', 'low'],
      team_member_status: ['invited', 'active', 'suspended'],
      tracking_device: ['desktop', 'mobile', 'both'],
      workspace_role: ['client_viewer', 'analyst', 'strategist', 'admin'],
    },
  },
} as const;
