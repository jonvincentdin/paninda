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
    PostgrestVersion: '14.18';
  };
  public: {
    Tables: {
      inventory_balances: {
        Row: {
          product_id: string;
          quantity: number;
          revision: number;
          shop_id: string;
          updated_at: string;
        };
        Insert: {
          product_id: string;
          quantity?: number;
          revision?: number;
          shop_id: string;
          updated_at?: string;
        };
        Update: {
          product_id?: string;
          quantity?: number;
          revision?: number;
          shop_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'inventory_balances_shop_id_product_id_fkey';
            columns: ['shop_id', 'product_id'];
            isOneToOne: true;
            referencedRelation: 'shop_products';
            referencedColumns: ['shop_id', 'product_id'];
          },
        ];
      };
      inventory_movements: {
        Row: {
          actor_id: string;
          created_at: string;
          delta: number;
          id: string;
          operation_id: string;
          product_id: string;
          quantity_after: number;
          reason: string;
          shop_id: string;
        };
        Insert: {
          actor_id: string;
          created_at?: string;
          delta: number;
          id?: string;
          operation_id: string;
          product_id: string;
          quantity_after: number;
          reason: string;
          shop_id: string;
        };
        Update: {
          actor_id?: string;
          created_at?: string;
          delta?: number;
          id?: string;
          operation_id?: string;
          product_id?: string;
          quantity_after?: number;
          reason?: string;
          shop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'inventory_movements_actor_id_fkey';
            columns: ['actor_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'inventory_movements_shop_id_product_id_fkey';
            columns: ['shop_id', 'product_id'];
            isOneToOne: false;
            referencedRelation: 'inventory_balances';
            referencedColumns: ['shop_id', 'product_id'];
          },
        ];
      };
      product_identifiers: {
        Row: {
          barcode: string;
          created_at: string;
          product_id: string;
        };
        Insert: {
          barcode: string;
          created_at?: string;
          product_id: string;
        };
        Update: {
          barcode?: string;
          created_at?: string;
          product_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'product_identifiers_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      product_photo_features: {
        Row: {
          embedding: number[];
          model_version: string;
          photo_id: string;
        };
        Insert: {
          embedding: number[];
          model_version: string;
          photo_id: string;
        };
        Update: {
          embedding?: number[];
          model_version?: string;
          photo_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'product_photo_features_photo_id_fkey';
            columns: ['photo_id'];
            isOneToOne: true;
            referencedRelation: 'product_photos';
            referencedColumns: ['id'];
          },
        ];
      };
      product_photos: {
        Row: {
          bytes: number;
          created_at: string;
          created_by: string;
          height: number;
          id: string;
          object_path: string;
          product_id: string;
          sha256: string;
          width: number;
        };
        Insert: {
          bytes: number;
          created_at?: string;
          created_by: string;
          height: number;
          id: string;
          object_path: string;
          product_id: string;
          sha256: string;
          width: number;
        };
        Update: {
          bytes?: number;
          created_at?: string;
          created_by?: string;
          height?: number;
          id?: string;
          object_path?: string;
          product_id?: string;
          sha256?: string;
          width?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'product_photos_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'product_photos_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          catalog_shop_id: string | null;
          category: string;
          created_at: string;
          description: string;
          id: string;
          is_published: boolean;
          name: string;
          revision: number;
          unit: string;
          updated_at: string;
        };
        Insert: {
          catalog_shop_id?: string | null;
          category: string;
          created_at?: string;
          description?: string;
          id?: string;
          is_published?: boolean;
          name: string;
          revision?: number;
          unit: string;
          updated_at?: string;
        };
        Update: {
          catalog_shop_id?: string | null;
          category?: string;
          created_at?: string;
          description?: string;
          id?: string;
          is_published?: boolean;
          name?: string;
          revision?: number;
          unit?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'products_catalog_shop_id_fkey';
            columns: ['catalog_shop_id'];
            isOneToOne: false;
            referencedRelation: 'shops';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          display_name?: string;
          id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      saved_stores: {
        Row: {
          created_at: string;
          shop_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          shop_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          shop_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'saved_stores_shop_id_fkey';
            columns: ['shop_id'];
            isOneToOne: false;
            referencedRelation: 'shops';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'saved_stores_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      seller_operations: {
        Row: {
          actor_id: string;
          created_at: string;
          operation_id: string;
          request: Json;
          response: Json;
          shop_id: string;
        };
        Insert: {
          actor_id: string;
          created_at?: string;
          operation_id: string;
          request: Json;
          response: Json;
          shop_id: string;
        };
        Update: {
          actor_id?: string;
          created_at?: string;
          operation_id?: string;
          request?: Json;
          response?: Json;
          shop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'seller_operations_actor_id_fkey';
            columns: ['actor_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'seller_operations_shop_id_fkey';
            columns: ['shop_id'];
            isOneToOne: false;
            referencedRelation: 'shops';
            referencedColumns: ['id'];
          },
        ];
      };
      shop_audit_log: {
        Row: {
          action: string;
          actor_id: string;
          created_at: string;
          details: Json;
          id: string;
          operation_id: string;
          shop_id: string;
        };
        Insert: {
          action: string;
          actor_id: string;
          created_at?: string;
          details: Json;
          id?: string;
          operation_id: string;
          shop_id: string;
        };
        Update: {
          action?: string;
          actor_id?: string;
          created_at?: string;
          details?: Json;
          id?: string;
          operation_id?: string;
          shop_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'shop_audit_log_actor_id_fkey';
            columns: ['actor_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'shop_audit_log_shop_id_fkey';
            columns: ['shop_id'];
            isOneToOne: false;
            referencedRelation: 'shops';
            referencedColumns: ['id'];
          },
        ];
      };
      shop_members: {
        Row: {
          created_at: string;
          role: string;
          shop_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          role: string;
          shop_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          role?: string;
          shop_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'shop_members_shop_id_fkey';
            columns: ['shop_id'];
            isOneToOne: false;
            referencedRelation: 'shops';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'shop_members_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      shop_products: {
        Row: {
          availability: string;
          is_listed: boolean;
          price_centavos: number;
          product_id: string;
          revision: number;
          shop_id: string;
          updated_at: string;
        };
        Insert: {
          availability?: string;
          is_listed?: boolean;
          price_centavos: number;
          product_id: string;
          revision?: number;
          shop_id: string;
          updated_at?: string;
        };
        Update: {
          availability?: string;
          is_listed?: boolean;
          price_centavos?: number;
          product_id?: string;
          revision?: number;
          shop_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'shop_products_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'shop_products_shop_id_fkey';
            columns: ['shop_id'];
            isOneToOne: false;
            referencedRelation: 'shops';
            referencedColumns: ['id'];
          },
        ];
      };
      shops: {
        Row: {
          archived_at: string | null;
          area: string;
          business_hours: string;
          created_at: string;
          description: string;
          id: string;
          is_published: boolean;
          name: string;
          revision: number;
          updated_at: string;
        };
        Insert: {
          archived_at?: string | null;
          area?: string;
          business_hours?: string;
          created_at?: string;
          description?: string;
          id?: string;
          is_published?: boolean;
          name: string;
          revision?: number;
          updated_at?: string;
        };
        Update: {
          archived_at?: string | null;
          area?: string;
          business_hours?: string;
          created_at?: string;
          description?: string;
          id?: string;
          is_published?: boolean;
          name?: string;
          revision?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      commit_product_photo: {
        Args: {
          p_actor: string;
          p_bytes: number;
          p_embedding: number[];
          p_hash: string;
          p_height: number;
          p_model: string;
          p_photo: string;
          p_product: string;
          p_width: number;
        };
        Returns: string;
      };
      product_name_score: {
        Args: { p_name: string; p_query: string };
        Returns: number;
      };
      remove_product_photo: {
        Args: { p_actor: string; p_photo: string };
        Returns: string;
      };
      search_catalog: {
        Args: { p_page: number; p_query: string };
        Returns: {
          catalog_shop_id: string | null;
          category: string;
          created_at: string;
          description: string;
          id: string;
          is_published: boolean;
          name: string;
          revision: number;
          unit: string;
          updated_at: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'products';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      search_inventory: {
        Args: { p_page: number; p_query: string; p_shop_id: string };
        Returns: {
          availability: string;
          is_listed: boolean;
          price_centavos: number;
          product_id: string;
          revision: number;
          shop_id: string;
          updated_at: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'shop_products';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      search_offerings: {
        Args: {
          p_area: string;
          p_available: boolean;
          p_category: string;
          p_page: number;
          p_product_id: string;
          p_query: string;
          p_shop_id: string;
        };
        Returns: {
          availability: string;
          is_listed: boolean;
          price_centavos: number;
          product_id: string;
          revision: number;
          shop_id: string;
          updated_at: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'shop_products';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      seller_command: {
        Args: {
          p_action: string;
          p_expected_actor: string;
          p_operation_id: string;
          p_payload: Json;
          p_shop_id: string;
        };
        Returns: Json;
      };
      seller_execute: {
        Args: {
          p_action: string;
          p_operation_id: string;
          p_payload: Json;
          p_shop_id: string;
        };
        Returns: Json;
      };
      seller_has_product: { Args: { p_product_id: string }; Returns: boolean };
      seller_role: { Args: { p_shop_id: string }; Returns: string };
      valid_gtin14: { Args: { value: string }; Returns: boolean };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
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
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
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
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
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
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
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
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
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
    Enums: {},
  },
} as const;
