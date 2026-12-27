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
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_meldingen: {
        Row: {
          email: string | null
          gelezen_op: string | null
          gemaakt_op: string
          id: number
          soort: string
          user_id: string | null
        }
        Insert: {
          email?: string | null
          gelezen_op?: string | null
          gemaakt_op?: string
          id?: number
          soort: string
          user_id?: string | null
        }
        Update: {
          email?: string | null
          gelezen_op?: string | null
          gemaakt_op?: string
          id?: number
          soort?: string
          user_id?: string | null
        }
        Relationships: []
      }
      grocery_items: {
        Row: {
          ah_bonus_mechanism: string | null
          ah_category: string | null
          ah_image_url: string | null
          ah_is_bonus: boolean | null
          ah_product_id: number | null
          ah_product_title: string | null
          ah_quantity: number | null
          ah_unit_size: string | null
          checked: boolean
          created_at: string
          from_recipe: string | null
          id: string
          name: string
          note: string | null
          photo: string | null
          price: number | null
          price_before: number | null
          price_checked_at: string | null
          product_store: string | null
          product_url: string | null
          store: string | null
          user_id: string
        }
        Insert: {
          ah_bonus_mechanism?: string | null
          ah_category?: string | null
          ah_image_url?: string | null
          ah_is_bonus?: boolean | null
          ah_product_id?: number | null
          ah_product_title?: string | null
          ah_quantity?: number | null
          ah_unit_size?: string | null
          checked?: boolean
          created_at?: string
          from_recipe?: string | null
          id?: string
          name: string
          note?: string | null
          photo?: string | null
          price?: number | null
          price_before?: number | null
          price_checked_at?: string | null
          product_store?: string | null
          product_url?: string | null
          store?: string | null
          user_id: string
        }
        Update: {
          ah_bonus_mechanism?: string | null
          ah_category?: string | null
          ah_image_url?: string | null
          ah_is_bonus?: boolean | null
          ah_product_id?: number | null
          ah_product_title?: string | null
          ah_quantity?: number | null
          ah_unit_size?: string | null
          checked?: boolean
          created_at?: string
          from_recipe?: string | null
          id?: string
          name?: string
          note?: string | null
          photo?: string | null
          price?: number | null
          price_before?: number | null
          price_checked_at?: string | null
          product_store?: string | null
          product_url?: string | null
          store?: string | null
          user_id?: string
        }
        Relationships: []
      }
      item_memory: {
        Row: {
          note: string | null
          photo: string | null
          sleutel: string
          store: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          note?: string | null
          photo?: string | null
          sleutel: string
          store?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          note?: string | null
          photo?: string | null
          sleutel?: string
          store?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meal_plans: {
        Row: {
          created_at: string
          custom_meal_name: string | null
          day_index: number
          id: string
          meal_type: string
          recipe_id: string | null
          user_id: string
          week_start: string
        }
        Insert: {
          created_at?: string
          custom_meal_name?: string | null
          day_index: number
          id?: string
          meal_type: string
          recipe_id?: string | null
          user_id: string
          week_start: string
        }
        Update: {
          created_at?: string
          custom_meal_name?: string | null
          day_index?: number
          id?: string
          meal_type?: string
          recipe_id?: string | null
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "meal_plans_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      pantry_items: {
        Row: {
          created_at: string
          id: string
          level: string | null
          low: boolean
          name: string
          quantity: number
          source: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          level?: string | null
          low?: boolean
          name: string
          quantity?: number
          source?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string | null
          low?: boolean
          name?: string
          quantity?: number
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          count: number
          feature: string
          period: string
          updated_at: string
          user_id: string
        }
        Insert: {
          count?: number
          feature: string
          period: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          feature?: string
          period?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      plus_members: {
        Row: {
          expires_at: string | null
          note: string | null
          source: string
          started_at: string
          user_id: string
        }
        Insert: {
          expires_at?: string | null
          note?: string | null
          source?: string
          started_at?: string
          user_id: string
        }
        Update: {
          expires_at?: string | null
          note?: string | null
          source?: string
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: { id: string; user_id: string; endpoint: string; p256dh: string; auth: string; user_agent: string | null; created_at: string; last_used_at: string | null }
        Insert: { id?: string; user_id: string; endpoint: string; p256dh: string; auth: string; user_agent?: string | null; created_at?: string; last_used_at?: string | null }
        Update: { id?: string; user_id?: string; endpoint?: string; p256dh?: string; auth?: string; user_agent?: string | null; created_at?: string; last_used_at?: string | null }
        Relationships: []
      }
      push_settings: {
        Row: { user_id: string; toegevoegd: boolean; winkel: boolean; klaar: boolean; voorraad: boolean; club: boolean; stille_uren: boolean; tijdzone: string; updated_at: string }
        Insert: { user_id: string; toegevoegd?: boolean; winkel?: boolean; klaar?: boolean; voorraad?: boolean; club?: boolean; stille_uren?: boolean; tijdzone?: string; updated_at?: string }
        Update: { user_id?: string; toegevoegd?: boolean; winkel?: boolean; klaar?: boolean; voorraad?: boolean; club?: boolean; stille_uren?: boolean; tijdzone?: string; updated_at?: string }
        Relationships: []
      }
      app_settings: {
        Row: { key: string; updated_at: string; value: Json }
        Insert: { key: string; updated_at?: string; value?: Json }
        Update: { key?: string; updated_at?: string; value?: Json }
        Relationships: []
      }
      admins: {
        Row: { created_at: string; user_id: string }
        Insert: { created_at?: string; user_id: string }
        Update: { created_at?: string; user_id?: string }
        Relationships: []
      }
      purchase_history: {
        Row: {
          created_at: string
          id: string
          item_name: string
          last_purchased_at: string
          purchase_count: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_name: string
          last_purchased_at?: string
          purchase_count?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_name?: string
          last_purchased_at?: string
          purchase_count?: number
          user_id?: string
        }
        Relationships: []
      }
      recipe_categories: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      recipes: {
        Row: {
          categories: string[]
          created_at: string
          description: string
          id: string
          image_url: string | null
          ingredients: string[]
          instructions: string | null
          macros: Json | null
          name: string
          servings: number | null
          source_url: string | null
          user_id: string
        }
        Insert: {
          categories?: string[]
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          ingredients?: string[]
          instructions?: string | null
          macros?: Json | null
          name: string
          servings?: number | null
          source_url?: string | null
          user_id: string
        }
        Update: {
          categories?: string[]
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          ingredients?: string[]
          instructions?: string | null
          macros?: Json | null
          name?: string
          servings?: number | null
          source_url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      shared_grocery_items: {
        Row: {
          checked: boolean
          created_at: string
          from_recipe: string | null
          id: string
          list_id: string
          name: string
        }
        Insert: {
          checked?: boolean
          created_at?: string
          from_recipe?: string | null
          id?: string
          list_id: string
          name: string
        }
        Update: {
          checked?: boolean
          created_at?: string
          from_recipe?: string | null
          id?: string
          list_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_grocery_items_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "shared_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_list_members: {
        Row: {
          created_at: string
          id: string
          list_id: string
          member_id: string
          owner_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          list_id: string
          member_id: string
          owner_id: string
        }
        Update: {
          created_at?: string
          id?: string
          list_id?: string
          member_id?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_list_members_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "shared_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      shared_lists: {
        Row: {
          created_at: string
          id: string
          name: string
          share_code: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          name?: string
          share_code?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          share_code?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          pantry_staples: string[]
          updated_at: string
          user_id: string
        }
        Insert: {
          pantry_staples?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          pantry_staples?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      usuals: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_shared_list_by_code: {
        Args: { _share_code: string }
        Returns: {
          created_at: string
          id: string
          name: string
          share_code: string
          user_id: string
        }[]
      }
      admin_meldingen_gelezen: { Args: Record<string, never>; Returns: number }
      admin_overview: { Args: Record<string, never>; Returns: Json }
      admin_set_plus: { Args: { _user: string; _on: boolean; _note?: string | null }; Returns: boolean }
      admin_trechter: {
        Args: { _dagen?: number }
        Returns: { account: number; bezoek: number; bron: string; gestart: number; mislukt: number; partner: number; plus: number; tik: number; uitnodiging: number }[]
      }
      admin_usage: {
        Args: { _months?: number }
        Returns: { acties: number; feature: string; gebruikers: number; period: string }[]
      }
      admin_users: {
        Args: { _search?: string | null; _limit?: number }
        Returns: {
          aangemaakt: string
          acties_deze_maand: number
          email: string
          is_gast: boolean
          laatst_gezien: string | null
          lijstitems: number
          plus: boolean
          recepten: number
          user_id: string
          voorraad: number
        }[]
      }
      has_shared_access: { Args: { _owner: string }; Returns: boolean }
      is_admin: { Args: Record<string, never>; Returns: boolean }
      tel_bezoek: { Args: { _bron?: string; _wat?: string }; Returns: undefined }
      is_plus: { Args: { _user: string }; Returns: boolean }
      is_valid_shared_list: { Args: { _list_id: string }; Returns: boolean }
      join_shared_list: { Args: { _share_code: string }; Returns: string }
      meld_toestel_aan: {
        Args: { _endpoint: string; _p256dh: string; _auth: string; _user_agent?: string }
        Returns: undefined
      }
      cart_club_leden: {
        Args: Record<PropertyKey, never>
        Returns: { user_id: string; naam: string | null; eigenaar: boolean; jij: boolean; sinds: string | null }[]
      }
      cart_club_uitnodiging: {
        Args: { _share_code: string }
        Returns: { eigenaar_naam: string | null; leden: number; al_lid: boolean; aangevraagd: boolean }[]
      }
      cart_club_aanvragen: {
        Args: Record<PropertyKey, never>
        Returns: { user_id: string; naam: string | null; sinds: string }[]
      }
      vraag_toegang: { Args: { _share_code: string }; Returns: string }
      laat_lid_toe: { Args: { _user: string }; Returns: boolean }
      weiger_aanvraag: { Args: { _user: string }; Returns: undefined }
      trek_aanvraag_in: { Args: { _share_code: string }; Returns: undefined }
      user_has_shared_list: { Args: { _user_id: string }; Returns: boolean }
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
