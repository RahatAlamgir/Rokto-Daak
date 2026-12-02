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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      blood_requests: {
        Row: {
          accepted_count: number
          blood_group: Database["public"]["Enums"]["blood_group"]
          created_at: string
          district: string
          hospital_address: string | null
          hospital_name: string
          id: string
          needed_by: string
          note: string | null
          patient_condition: string | null
          patient_name: string
          requester_id: string
          status: Database["public"]["Enums"]["request_status"]
          target_donor_id: string | null
          units_fulfilled: number
          units_needed: number
          upazila: string | null
          updated_at: string
          urgency: Database["public"]["Enums"]["urgency_level"]
        }
        ComputedFields: never
        Insert: {
          accepted_count?: number
          blood_group: Database["public"]["Enums"]["blood_group"]
          created_at?: string
          district: string
          hospital_address?: string | null
          hospital_name: string
          id?: string
          needed_by: string
          note?: string | null
          patient_condition?: string | null
          patient_name: string
          requester_id: string
          status?: Database["public"]["Enums"]["request_status"]
          target_donor_id?: string | null
          units_fulfilled?: number
          units_needed: number
          upazila?: string | null
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
        }
        Update: {
          accepted_count?: number
          blood_group?: Database["public"]["Enums"]["blood_group"]
          created_at?: string
          district?: string
          hospital_address?: string | null
          hospital_name?: string
          id?: string
          needed_by?: string
          note?: string | null
          patient_condition?: string | null
          patient_name?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["request_status"]
          target_donor_id?: string | null
          units_fulfilled?: number
          units_needed?: number
          upazila?: string | null
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
        }
        Relationships: [
          {
            foreignKeyName: "blood_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_requests_target_donor_id_fkey"
            columns: ["target_donor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          actor_id: string | null
          created_at: string
          data: NonNullable<Json>
          id: string
          read_at: string | null
          request_id: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          read_at?: string | null
          request_id?: string | null
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          read_at?: string | null
          request_id?: string | null
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "blood_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_private: {
        Row: {
          date_of_birth: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          date_of_birth?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          date_of_birth?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_private_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          bio: string | null
          blood_group: Database["public"]["Enums"]["blood_group"] | null
          created_at: string
          district: string | null
          donation_count: number
          full_name: string
          gender: Database["public"]["Enums"]["gender_type"] | null
          id: string
          is_available: boolean
          is_onboarded: boolean
          last_donated_at: string | null
          rating_avg: number
          rating_count: number
          upazila: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          bio?: string | null
          blood_group?: Database["public"]["Enums"]["blood_group"] | null
          created_at?: string
          district?: string | null
          donation_count?: number
          full_name?: string
          gender?: Database["public"]["Enums"]["gender_type"] | null
          id: string
          is_available?: boolean
          is_onboarded?: boolean
          last_donated_at?: string | null
          rating_avg?: number
          rating_count?: number
          upazila?: string | null
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          bio?: string | null
          blood_group?: Database["public"]["Enums"]["blood_group"] | null
          created_at?: string
          district?: string | null
          donation_count?: number
          full_name?: string
          gender?: Database["public"]["Enums"]["gender_type"] | null
          id?: string
          is_available?: boolean
          is_onboarded?: boolean
          last_donated_at?: string | null
          rating_avg?: number
          rating_count?: number
          upazila?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          ratee_id: string
          rater_id: string
          response_id: string
          stars: number
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          ratee_id: string
          rater_id: string
          response_id: string
          stars: number
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          ratee_id?: string
          rater_id?: string
          response_id?: string
          stars?: number
        }
        Relationships: [
          {
            foreignKeyName: "ratings_ratee_id_fkey"
            columns: ["ratee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_rater_id_fkey"
            columns: ["rater_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ratings_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "request_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string
          target_id: string
          target_type: Database["public"]["Enums"]["report_target"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          target_id: string
          target_type: Database["public"]["Enums"]["report_target"]
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          target_id?: string
          target_type?: Database["public"]["Enums"]["report_target"]
        }
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      request_contacts: {
        Row: {
          alt_phone: string | null
          phone: string
          request_id: string
        }
        ComputedFields: never
        Insert: {
          alt_phone?: string | null
          phone: string
          request_id: string
        }
        Update: {
          alt_phone?: string | null
          phone?: string
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_contacts_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "blood_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      request_responses: {
        Row: {
          created_at: string
          donated_at: string | null
          donor_id: string
          id: string
          message: string | null
          request_id: string
          status: Database["public"]["Enums"]["response_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          donated_at?: string | null
          donor_id: string
          id?: string
          message?: string | null
          request_id: string
          status?: Database["public"]["Enums"]["response_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          donated_at?: string | null
          donor_id?: string
          id?: string
          message?: string | null
          request_id?: string
          status?: Database["public"]["Enums"]["response_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_responses_donor_id_fkey"
            columns: ["donor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "request_responses_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "blood_requests"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_request: {
        Args: { p_message?: string; p_request_id: string }
        Returns: string
      }
      compatible_donor_groups: {
        Args: { p_recipient: Database["public"]["Enums"]["blood_group"] }
        Returns: Database["public"]["Enums"]["blood_group"][]
      }
      decline_response: { Args: { p_response_id: string }; Returns: undefined }
      donation_gap_days: { Args: Record<PropertyKey, never>; Returns: number }
      expire_old_requests: { Args: Record<PropertyKey, never>; Returns: number }
      get_request_contacts: {
        Args: { p_request_id: string }
        Returns: {
          alt_phone: string
          contact_role: string
          full_name: string
          phone: string
          user_id: string
        }[]
      }
      is_eligible: { Args: { p_last: string }; Returns: boolean }
      mark_donated: { Args: { p_response_id: string }; Returns: undefined }
      mark_no_show: { Args: { p_response_id: string }; Returns: undefined }
      rate_participant: {
        Args: { p_comment?: string; p_response_id: string; p_stars: number }
        Returns: undefined
      }
      withdraw_response: { Args: { p_response_id: string }; Returns: undefined }
    }
    Enums: {
      blood_group: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-"
      gender_type: "male" | "female" | "other"
      notification_type:
        | "new_request_nearby"
        | "direct_request"
        | "request_accepted"
        | "response_withdrawn"
        | "response_declined"
        | "marked_donated"
        | "request_fulfilled"
        | "request_cancelled"
        | "new_rating"
      report_target: "user" | "request"
      request_status: "open" | "fulfilled" | "cancelled" | "expired"
      response_status:
        | "accepted"
        | "withdrawn"
        | "declined"
        | "donated"
        | "no_show"
      urgency_level: "critical" | "urgent" | "normal"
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
    Enums: {
      blood_group: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      gender_type: ["male", "female", "other"],
      notification_type: [
        "new_request_nearby",
        "direct_request",
        "request_accepted",
        "response_withdrawn",
        "response_declined",
        "marked_donated",
        "request_fulfilled",
        "request_cancelled",
        "new_rating",
      ],
      report_target: ["user", "request"],
      request_status: ["open", "fulfilled", "cancelled", "expired"],
      response_status: [
        "accepted",
        "withdrawn",
        "declined",
        "donated",
        "no_show",
      ],
      urgency_level: ["critical", "urgent", "normal"],
    },
  },
} as const
