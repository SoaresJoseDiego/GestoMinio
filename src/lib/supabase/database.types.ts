export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      access_attempts: {
        Row: {
          created_at: string
          expires_at: string
          id: number
          key_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: never
          key_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: never
          key_hash?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          author_type: string
          body: string
          created_at: string
          deleted_at: string | null
          id: number
          occurrence_id: number
          resident_id: number | null
          staff_id: string | null
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          author_type: string
          body: string
          created_at?: string
          deleted_at?: string | null
          id?: never
          occurrence_id: number
          resident_id?: number | null
          staff_id?: string | null
          submission_id: string
        }
        Update: {
          author_type?: string
          body?: string
          created_at?: string
          deleted_at?: string | null
          id?: never
          occurrence_id?: number
          resident_id?: number | null
          staff_id?: string | null
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_occurrence_id_fkey"
            columns: ["occurrence_id"]
            isOneToOne: false
            referencedRelation: "occurrences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_resident_id_fkey"
            columns: ["resident_id"]
            isOneToOne: false
            referencedRelation: "residents"
            referencedColumns: ["id"]
          },
        ]
      }
      occurrences: {
        Row: {
          author_type: string
          category: string
          created_at: string
          description: string
          id: number
          location: string
          number: number
          photo_path: string | null
          resident_id: number | null
          staff_id: string | null
          status: string
          status_changed_at: string | null
          status_version: number
          submission_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author_type: string
          category: string
          created_at?: string
          description: string
          id?: never
          location: string
          number?: never
          photo_path?: string | null
          resident_id?: number | null
          staff_id?: string | null
          status?: string
          status_changed_at?: string | null
          status_version?: number
          submission_id: string
          title: string
        }
        Update: {
          author_type?: string
          category?: string
          created_at?: string
          description?: string
          id?: never
          location?: string
          number?: never
          photo_path?: string | null
          resident_id?: number | null
          staff_id?: string | null
          status?: string
          status_changed_at?: string | null
          status_version?: number
          submission_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "occurrences_resident_id_fkey"
            columns: ["resident_id"]
            isOneToOne: false
            referencedRelation: "residents"
            referencedColumns: ["id"]
          },
        ]
      }
      resident_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: number
          resident_id: number
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: never
          resident_id: number
          token_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: never
          resident_id?: number
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "resident_sessions_resident_id_fkey"
            columns: ["resident_id"]
            isOneToOne: false
            referencedRelation: "residents"
            referencedColumns: ["id"]
          },
        ]
      }
      residents: {
        Row: {
          apartment: string
          created_at: string
          email: string
          full_name: string
          id: number
          is_active: boolean
          phone: string
          tower: string
        }
        ComputedFields: never
        Insert: {
          apartment: string
          created_at?: string
          email: string
          full_name: string
          id?: never
          is_active?: boolean
          phone: string
          tower: string
        }
        Update: {
          apartment?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: never
          is_active?: boolean
          phone?: string
          tower?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_comment: {
        Args: {
          p_comment_id: number
          p_occurrence_number: number
          p_resident_id?: number
          p_staff_id?: string
        }
        Returns: string
      }
      list_expired_pending_photos: {
        Args: { p_limit: number }
        Returns: {
          path: string
        }[]
      }
      occurrence_totals: {
        Args: { p_now?: string }
        Returns: {
          in_progress: number
          resolved_this_month: number
          total: number
        }[]
      }
      register_access_attempt: {
        Args: { p_key_hash: string; p_limit: number; p_window: string }
        Returns: number
      }
      search_residents: {
        Args: { p_limit: number; p_offset: number; p_term: string }
        Returns: {
          apartment: string
          created_at: string
          email: string
          full_name: string
          id: number
          is_active: boolean
          phone: string
          total_count: number
          tower: string
        }[]
      }
      set_resident_active: {
        Args: { p_active: boolean; p_id: number }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
