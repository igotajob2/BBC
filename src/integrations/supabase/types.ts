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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          user_email: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          user_email?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          user_email?: string | null
          user_id?: string
        }
        Relationships: []
      }
      advertisements: {
        Row: {
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          link_url: string
          position: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          link_url: string
          position?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          link_url?: string
          position?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      album_items: {
        Row: {
          album_id: string
          caption: string | null
          created_at: string
          display_order: number | null
          file_name: string | null
          file_size: number | null
          id: string
          media_type: string
          media_url: string
          title: string | null
        }
        Insert: {
          album_id: string
          caption?: string | null
          created_at?: string
          display_order?: number | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          media_type: string
          media_url: string
          title?: string | null
        }
        Update: {
          album_id?: string
          caption?: string | null
          created_at?: string
          display_order?: number | null
          file_name?: string | null
          file_size?: number | null
          id?: string
          media_type?: string
          media_url?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "album_items_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
        ]
      }
      albums: {
        Row: {
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          department_id: string | null
          description: string | null
          id: string
          is_featured: boolean | null
          is_published: boolean | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          description?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          description?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "albums_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      article_submissions: {
        Row: {
          admin_notes: string | null
          attachments: string[] | null
          category_id: string | null
          content: string
          created_at: string
          discord_username: string
          excerpt: string | null
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          rp_name: string
          status: Database["public"]["Enums"]["submission_status"]
          title: string
        }
        Insert: {
          admin_notes?: string | null
          attachments?: string[] | null
          category_id?: string | null
          content: string
          created_at?: string
          discord_username: string
          excerpt?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          rp_name: string
          status?: Database["public"]["Enums"]["submission_status"]
          title: string
        }
        Update: {
          admin_notes?: string | null
          attachments?: string[] | null
          category_id?: string | null
          content?: string
          created_at?: string
          discord_username?: string
          excerpt?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          rp_name?: string
          status?: Database["public"]["Enums"]["submission_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "article_submissions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      articles: {
        Row: {
          attachments: string[] | null
          author_name: string | null
          body_sections: Json | null
          category_id: string | null
          content: string
          created_at: string
          excerpt: string | null
          footer: string | null
          id: string
          image_url: string | null
          is_breaking: boolean
          is_featured: boolean
          is_published: boolean
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          video_url: string | null
          views: number
        }
        Insert: {
          attachments?: string[] | null
          author_name?: string | null
          body_sections?: Json | null
          category_id?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          footer?: string | null
          id?: string
          image_url?: string | null
          is_breaking?: boolean
          is_featured?: boolean
          is_published?: boolean
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
          video_url?: string | null
          views?: number
        }
        Update: {
          attachments?: string[] | null
          author_name?: string | null
          body_sections?: Json | null
          category_id?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          footer?: string | null
          id?: string
          image_url?: string | null
          is_breaking?: boolean
          is_featured?: boolean
          is_published?: boolean
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          video_url?: string | null
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "articles_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          display_order: number
          icon: string | null
          id: string
          name: string
          parent_id: string | null
          slug: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          name: string
          parent_id?: string | null
          slug: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      editable_pages: {
        Row: {
          content: Json
          id: string
          page_key: string
          title: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          content?: Json
          id?: string
          page_key: string
          title: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          content?: Json
          id?: string
          page_key?: string
          title?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      election_candidates: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string | null
          is_incumbent: boolean
          is_winner: boolean
          name: string
          party: string
          party_color: string
          race_id: string
          vote_percentage: number
          votes: number
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string | null
          is_incumbent?: boolean
          is_winner?: boolean
          name: string
          party?: string
          party_color?: string
          race_id: string
          vote_percentage?: number
          votes?: number
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string | null
          is_incumbent?: boolean
          is_winner?: boolean
          name?: string
          party?: string
          party_color?: string
          race_id?: string
          vote_percentage?: number
          votes?: number
        }
        Relationships: [
          {
            foreignKeyName: "election_candidates_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "election_races"
            referencedColumns: ["id"]
          },
        ]
      }
      election_races: {
        Row: {
          created_at: string
          description: string | null
          district: string | null
          id: string
          is_projection: boolean
          last_updated: string | null
          race_type: string
          reporting_percentage: number
          state_code: string
          status: string
          title: string
          updated_at: string
          year: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          district?: string | null
          id?: string
          is_projection?: boolean
          last_updated?: string | null
          race_type?: string
          reporting_percentage?: number
          state_code?: string
          status?: string
          title: string
          updated_at?: string
          year?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          district?: string | null
          id?: string
          is_projection?: boolean
          last_updated?: string | null
          race_type?: string
          reporting_percentage?: number
          state_code?: string
          status?: string
          title?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      election_state_results: {
        Row: {
          created_at: string
          electoral_votes: number
          id: string
          margin: number
          race_id: string
          reporting_percentage: number
          state_code: string
          status: string
          total_votes: number
          updated_at: string
          winning_candidate_id: string | null
          winning_party: string | null
        }
        Insert: {
          created_at?: string
          electoral_votes?: number
          id?: string
          margin?: number
          race_id: string
          reporting_percentage?: number
          state_code: string
          status?: string
          total_votes?: number
          updated_at?: string
          winning_candidate_id?: string | null
          winning_party?: string | null
        }
        Update: {
          created_at?: string
          electoral_votes?: number
          id?: string
          margin?: number
          race_id?: string
          reporting_percentage?: number
          state_code?: string
          status?: string
          total_votes?: number
          updated_at?: string
          winning_candidate_id?: string | null
          winning_party?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "election_state_results_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "election_races"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "election_state_results_winning_candidate_id_fkey"
            columns: ["winning_candidate_id"]
            isOneToOne: false
            referencedRelation: "election_candidates"
            referencedColumns: ["id"]
          },
        ]
      }
      homepage_banners: {
        Row: {
          button_text: string | null
          created_at: string
          display_order: number
          ends_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          link_url: string | null
          starts_at: string | null
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          button_text?: string | null
          created_at?: string
          display_order?: number
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          starts_at?: string | null
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          button_text?: string | null
          created_at?: string
          display_order?: number
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          starts_at?: string | null
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      live_slides: {
        Row: {
          caption: string | null
          created_at: string
          duration: number
          id: string
          is_active: boolean
          media_type: string
          media_url: string
          slide_order: number
          title: string | null
          updated_at: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          duration?: number
          id?: string
          is_active?: boolean
          media_type?: string
          media_url: string
          slide_order?: number
          title?: string | null
          updated_at?: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          duration?: number
          id?: string
          is_active?: boolean
          media_type?: string
          media_url?: string
          slide_order?: number
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      live_slides_settings: {
        Row: {
          auto_advance: boolean
          break_message: string | null
          default_duration: number
          id: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          auto_advance?: boolean
          break_message?: string | null
          default_duration?: number
          id?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          auto_advance?: boolean
          break_message?: string | null
          default_duration?: number
          id?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      live_updates: {
        Row: {
          content: string
          content_type: string
          created_at: string
          id: string
          is_active: boolean
          media_url: string | null
          priority: number
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          content_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          media_url?: string | null
          priority?: number
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          content_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          media_url?: string | null
          priority?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      newspaper_subscriptions: {
        Row: {
          address: string
          admin_notes: string | null
          city: string
          created_at: string
          delivery_method: string
          delivery_notes: string | null
          delivery_status: string
          duration_months: number
          edition_preference: string
          email: string
          full_name: string
          id: string
          last_delivered_at: string | null
          notes: string | null
          phone: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          state: string
          status: string
          subscription_type: string
          total_deliveries: number
          updated_at: string
          zip_code: string
        }
        Insert: {
          address: string
          admin_notes?: string | null
          city: string
          created_at?: string
          delivery_method?: string
          delivery_notes?: string | null
          delivery_status?: string
          duration_months?: number
          edition_preference?: string
          email: string
          full_name: string
          id?: string
          last_delivered_at?: string | null
          notes?: string | null
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          state: string
          status?: string
          subscription_type?: string
          total_deliveries?: number
          updated_at?: string
          zip_code: string
        }
        Update: {
          address?: string
          admin_notes?: string | null
          city?: string
          created_at?: string
          delivery_method?: string
          delivery_notes?: string | null
          delivery_status?: string
          duration_months?: number
          edition_preference?: string
          email?: string
          full_name?: string
          id?: string
          last_delivered_at?: string | null
          notes?: string | null
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          state?: string
          status?: string
          subscription_type?: string
          total_deliveries?: number
          updated_at?: string
          zip_code?: string
        }
        Relationships: []
      }
      newspapers: {
        Row: {
          article_ids: string[]
          cover_image_url: string | null
          created_at: string
          edition_date: string
          edition_type: string
          headline: string | null
          id: string
          is_published: boolean
          subheadline: string | null
          title: string
          updated_at: string
        }
        Insert: {
          article_ids?: string[]
          cover_image_url?: string | null
          created_at?: string
          edition_date?: string
          edition_type?: string
          headline?: string | null
          id?: string
          is_published?: boolean
          subheadline?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          article_ids?: string[]
          cover_image_url?: string | null
          created_at?: string
          edition_date?: string
          edition_type?: string
          headline?: string | null
          id?: string
          is_published?: boolean
          subheadline?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          is_active: boolean
          p256dh: string
          user_agent: string | null
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          is_active?: boolean
          p256dh: string
          user_agent?: string | null
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          is_active?: boolean
          p256dh?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      poll_votes: {
        Row: {
          created_at: string
          id: string
          option_index: number
          poll_id: string
          voter_ip: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          option_index: number
          poll_id: string
          voter_ip?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          option_index?: number
          poll_id?: string
          voter_ip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          is_active: boolean
          options: Json
          position: string
          question: string
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          options?: Json
          position?: string
          question: string
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          is_active?: boolean
          options?: Json
          position?: string
          question?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: string
          key: string
          updated_at: string | null
          updated_by: string | null
          value: Json
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string | null
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          can_manage_advertisements: boolean
          can_manage_albums: boolean
          can_manage_articles: boolean
          can_manage_banners: boolean
          can_manage_categories: boolean
          can_manage_live_updates: boolean
          can_manage_newspapers: boolean
          can_manage_pages: boolean
          can_manage_polls: boolean
          can_manage_settings: boolean
          can_manage_submissions: boolean
          can_manage_users: boolean
          can_view_logs: boolean
          created_at: string
          id: string
          is_super_admin: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          can_manage_advertisements?: boolean
          can_manage_albums?: boolean
          can_manage_articles?: boolean
          can_manage_banners?: boolean
          can_manage_categories?: boolean
          can_manage_live_updates?: boolean
          can_manage_newspapers?: boolean
          can_manage_pages?: boolean
          can_manage_polls?: boolean
          can_manage_settings?: boolean
          can_manage_submissions?: boolean
          can_manage_users?: boolean
          can_view_logs?: boolean
          created_at?: string
          id?: string
          is_super_admin?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          can_manage_advertisements?: boolean
          can_manage_albums?: boolean
          can_manage_articles?: boolean
          can_manage_banners?: boolean
          can_manage_categories?: boolean
          can_manage_live_updates?: boolean
          can_manage_newspapers?: boolean
          can_manage_pages?: boolean
          can_manage_polls?: boolean
          can_manage_settings?: boolean
          can_manage_submissions?: boolean
          can_manage_users?: boolean
          can_view_logs?: boolean
          created_at?: string
          id?: string
          is_super_admin?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_is_super_admin: {
        Args: { check_user_id: string }
        Returns: boolean
      }
      has_permission: {
        Args: { _permission: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "editor" | "user"
      submission_status: "pending" | "approved" | "rejected"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "editor", "user"],
      submission_status: ["pending", "approved", "rejected"],
    },
  },
} as const
