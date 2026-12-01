export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      account_roles: {
        Row: {
          created_at: string;
          role: Database["public"]["Enums"]["account_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          role: Database["public"]["Enums"]["account_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          role?: Database["public"]["Enums"]["account_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      customer_profiles: {
        Row: {
          created_at: string;
          first_name: string;
          last_name: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          first_name: string;
          last_name: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          first_name?: string;
          last_name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      owner_profiles: {
        Row: {
          created_at: string;
          first_name: string;
          last_name: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          first_name: string;
          last_name: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          first_name?: string;
          last_name?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      restaurant_reviews: {
        Row: {
          customer_user_id: string;
          id: string;
          restaurant_id: string;
          review_text: string | null;
          stars: number;
          submitted_at: string;
          updated_at: string;
        };
        Insert: {
          customer_user_id: string;
          id?: string;
          restaurant_id: string;
          review_text?: string | null;
          stars: number;
          submitted_at?: string;
          updated_at?: string;
        };
        Update: {
          customer_user_id?: string;
          id?: string;
          restaurant_id?: string;
          review_text?: string | null;
          stars?: number;
          submitted_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "restaurant_reviews_restaurant_id_fkey";
            columns: ["restaurant_id"];
            isOneToOne: false;
            referencedRelation: "restaurants";
            referencedColumns: ["id"];
          },
        ];
      };
      restaurants: {
        Row: {
          address: string | null;
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          owner_user_id: string;
          phone: string | null;
          updated_at: string;
          weekly_hours: Json | null;
        };
        Insert: {
          address?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          owner_user_id: string;
          phone?: string | null;
          updated_at?: string;
          weekly_hours?: Json | null;
        };
        Update: {
          address?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          owner_user_id?: string;
          phone?: string | null;
          updated_at?: string;
          weekly_hours?: Json | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      delete_restaurant_review: {
        Args: { target_review_id: string };
        Returns: string;
      };
      get_customer_contribution_count: { Args: never; Returns: number };
      get_customer_restaurant_review: {
        Args: { target_restaurant_id: string };
        Returns: {
          review_id: string;
          review_text: string;
          stars: number;
          submitted_at: string;
          updated_at: string;
        }[];
      };
      get_public_restaurant: {
        Args: { target_restaurant_id: string };
        Returns: {
          address: string;
          average_rating: number;
          description: string;
          id: string;
          name: string;
          phone: string;
          rating_count: number;
          weekly_hours: Json;
        }[];
      };
      is_valid_weekly_hours: { Args: { value: Json }; Returns: boolean };
      list_customer_reviews: {
        Args: never;
        Returns: {
          restaurant_id: string;
          restaurant_name: string;
          review_id: string;
          review_text: string;
          stars: number;
          submitted_at: string;
          updated_at: string;
        }[];
      };
      list_public_restaurant_reviews: {
        Args: {
          result_limit?: number;
          result_offset?: number;
          target_restaurant_id: string;
        };
        Returns: {
          review_text: string;
          stars: number;
          submitted_at: string;
          total_count: number;
          updated_at: string;
        }[];
      };
      list_public_restaurants: {
        Args: {
          result_limit?: number;
          result_offset?: number;
          search_text?: string;
        };
        Returns: {
          address: string;
          average_rating: number;
          description: string;
          id: string;
          name: string;
          phone: string;
          rating_count: number;
          total_count: number;
          weekly_hours: Json;
        }[];
      };
      submit_restaurant_review: {
        Args: {
          rating_review_text?: string;
          rating_stars: number;
          target_restaurant_id: string;
        };
        Returns: string;
      };
      update_restaurant_review: {
        Args: {
          rating_review_text?: string;
          rating_stars: number;
          target_review_id: string;
        };
        Returns: string;
      };
    };
    Enums: {
      account_role: "customer" | "restaurant_owner";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      account_role: ["customer", "restaurant_owner"],
    },
  },
} as const;
