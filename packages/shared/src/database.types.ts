export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      stashes: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          color: string
          icon: string
          is_archived: boolean
          last_opened_at: string
          created_at: string
          updated_at: string
          deadline: string | null
          parked_note: string | null
          parked_at: string | null
          parked_tab_ids: string[] | null
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          color?: string
          icon?: string
          is_archived?: boolean
          last_opened_at?: string
          created_at?: string
          updated_at?: string
          deadline?: string | null
          parked_note?: string | null
          parked_at?: string | null
          parked_tab_ids?: string[] | null
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          color?: string
          icon?: string
          is_archived?: boolean
          last_opened_at?: string
          updated_at?: string
          deadline?: string | null
          parked_note?: string | null
          parked_at?: string | null
          parked_tab_ids?: string[] | null
        }
        Relationships: []
      }
      tabs: {
        Row: {
          id: string
          stash_id: string
          user_id: string
          url: string
          title: string
          favicon: string | null
          is_golden: boolean
          added_at: string
          added_from: 'extension' | 'manual' | 'import'
          opened_at: string | null
        }
        Insert: {
          id?: string
          stash_id: string
          user_id: string
          url: string
          title: string
          favicon?: string | null
          is_golden?: boolean
          added_at?: string
          added_from?: 'extension' | 'manual' | 'import'
          opened_at?: string | null
        }
        Update: {
          is_golden?: boolean
          title?: string
          favicon?: string | null
          opened_at?: string | null
        }
        Relationships: []
      }
      todos: {
        Row: {
          id: string
          stash_id: string
          user_id: string
          text: string
          is_done: boolean
          order: number
          created_at: string
        }
        Insert: {
          id?: string
          stash_id: string
          user_id: string
          text: string
          is_done?: boolean
          order?: number
          created_at?: string
        }
        Update: {
          text?: string
          is_done?: boolean
          order?: number
        }
        Relationships: []
      }
      scratchpads: {
        Row: {
          id: string
          stash_id: string
          user_id: string
          content: string
          content_json: Json | null
          updated_at: string
        }
        Insert: {
          id?: string
          stash_id: string
          user_id: string
          content?: string
          content_json?: Json | null
          updated_at?: string
        }
        Update: {
          content?: string
          content_json?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      people: {
        Row: {
          id: string
          stash_id: string
          user_id: string
          name: string
          role: string | null
          email: string | null
          avatar_initials: string
          avatar_color: string
        }
        Insert: {
          id?: string
          stash_id: string
          user_id: string
          name: string
          role?: string | null
          email?: string | null
          avatar_initials: string
          avatar_color?: string
        }
        Update: {
          name?: string
          role?: string | null
          email?: string | null
        }
        Relationships: []
      }
      time_entries: {
        Row: {
          id: string
          stash_id: string
          user_id: string
          started_at: string
          ended_at: string | null
          duration_seconds: number | null
        }
        Insert: {
          id?: string
          stash_id: string
          user_id: string
          started_at: string
          ended_at?: string | null
          duration_seconds?: number | null
        }
        Update: {
          ended_at?: string | null
          duration_seconds?: number | null
        }
        Relationships: []
      }
      shared_stashes: {
        Row: {
          id: string
          stash_id: string
          created_by: string
          token: string
          type: 'snapshot' | 'live'
          permission: 'view' | 'copy' | 'edit'
          password: string | null
          expires_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          stash_id: string
          created_by: string
          token: string
          type: 'snapshot' | 'live'
          permission: 'view' | 'copy' | 'edit'
          password?: string | null
          expires_at?: string | null
          created_at?: string
        }
        Update: {
          permission?: 'view' | 'copy' | 'edit'
          expires_at?: string | null
        }
        Relationships: []
      }
      dashboard_layouts: {
        Row: {
          id: string
          stash_id: string
          user_id: string
          layout: Json
        }
        Insert: {
          id?: string
          stash_id: string
          user_id: string
          layout?: Json
        }
        Update: {
          layout?: Json
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      get_shared_stash: {
        Args: { p_token: string; p_password?: string | null }
        Returns: {
          found: boolean
          requiresPassword: boolean
          unlocked: boolean
          share: {
            id: string
            stashId: string
            token: string
            type: 'snapshot' | 'live'
            permission: 'view' | 'copy' | 'edit'
            expiresAt: string | null
          } | null
          stash: {
            id: string
            name: string
            description: string | null
            color: string
            icon: string
          } | null
          tabs: { id: string; url: string; title: string; favicon: string | null; isGolden: boolean }[]
          todos: { id: string; text: string; isDone: boolean }[]
        }
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
