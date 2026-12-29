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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      access_requests: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      allowed_users: {
        Row: {
          created_at: string
          display_name: string | null
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string
          id?: string
        }
        Relationships: []
      }
      apify_metrics: {
        Row: {
          created_at: string | null
          external_id: string | null
          id: string
          metric_type: string
          platform: string
          raw_data: Json | null
          recorded_at: string | null
          unit: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          external_id?: string | null
          id?: string
          metric_type: string
          platform: string
          raw_data?: Json | null
          recorded_at?: string | null
          unit?: string | null
          value?: number | null
        }
        Update: {
          created_at?: string | null
          external_id?: string | null
          id?: string
          metric_type?: string
          platform?: string
          raw_data?: Json | null
          recorded_at?: string | null
          unit?: string | null
          value?: number | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          body_md: string
          category: string
          created_at: string
          description: string
          faq: NonNullable<Json>
          h1: string
          hero_image: string | null
          id: string
          keywords: string
          published_at: string
          reading_minutes: number
          slug: string
          source_video_ids: string[]
          speakable_summary: string | null
          status: string
          tags: string[]
          theme_key: string | null
          title: string
          tl_dr: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_md: string
          category?: string
          created_at?: string
          description: string
          faq?: NonNullable<Json>
          h1: string
          hero_image?: string | null
          id?: string
          keywords?: string
          published_at?: string
          reading_minutes?: number
          slug: string
          source_video_ids?: string[]
          speakable_summary?: string | null
          status?: string
          tags?: string[]
          theme_key?: string | null
          title: string
          tl_dr?: string | null
          updated_at?: string
        }
        Update: {
          body_md?: string
          category?: string
          created_at?: string
          description?: string
          faq?: NonNullable<Json>
          h1?: string
          hero_image?: string | null
          id?: string
          keywords?: string
          published_at?: string
          reading_minutes?: number
          slug?: string
          source_video_ids?: string[]
          speakable_summary?: string | null
          status?: string
          tags?: string[]
          theme_key?: string | null
          title?: string
          tl_dr?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      brand_metricool_cache: {
        Row: {
          brand_slug: string
          id: string
          payload: NonNullable<Json>
          period_from: string | null
          period_key: string
          period_label: string | null
          period_to: string | null
          refreshed_at: string
          scope: string
        }
        ComputedFields: never
        Insert: {
          brand_slug: string
          id?: string
          payload: NonNullable<Json>
          period_from?: string | null
          period_key: string
          period_label?: string | null
          period_to?: string | null
          refreshed_at?: string
          scope: string
        }
        Update: {
          brand_slug?: string
          id?: string
          payload?: NonNullable<Json>
          period_from?: string | null
          period_key?: string
          period_label?: string | null
          period_to?: string | null
          refreshed_at?: string
          scope?: string
        }
        Relationships: []
      }
      brand_reports: {
        Row: {
          brand_id: string
          content_items: NonNullable<Json>
          created_at: string
          id: string
          pdf_url: string | null
          period_end: string | null
          period_label: string
          period_start: string | null
          platforms: NonNullable<Json>
          summary: NonNullable<Json>
          title: string
          top_posts: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_id: string
          content_items?: NonNullable<Json>
          created_at?: string
          id?: string
          pdf_url?: string | null
          period_end?: string | null
          period_label: string
          period_start?: string | null
          platforms?: NonNullable<Json>
          summary?: NonNullable<Json>
          title: string
          top_posts?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          brand_id?: string
          content_items?: NonNullable<Json>
          created_at?: string
          id?: string
          pdf_url?: string | null
          period_end?: string | null
          period_label?: string
          period_start?: string | null
          platforms?: NonNullable<Json>
          summary?: NonNullable<Json>
          title?: string
          top_posts?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_reports_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_users: {
        Row: {
          access_mode: string
          brand_id: string
          created_at: string
          display_name: string | null
          email: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_mode?: string
          brand_id: string
          created_at?: string
          display_name?: string | null
          email: string
          id?: string
          user_id?: string | null
        }
        Update: {
          access_mode?: string
          brand_id?: string
          created_at?: string
          display_name?: string | null
          email?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_users_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          brand_color: string | null
          created_at: string
          id: string
          logo_url: string | null
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          brand_color?: string | null
          created_at?: string
          id?: string
          logo_url?: string | null
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      calendar_settings: {
        Row: {
          color: string
          description: string
          id: string
          name: string
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          description?: string
          id?: string
          name?: string
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          color?: string
          description?: string
          id?: string
          name?: string
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      expense_reports: {
        Row: {
          ai_extracted: Json | null
          amount_original: number | null
          amount_usd: number
          category: string | null
          city_id: string | null
          created_at: string
          currency: string
          description: string | null
          expense_date: string
          id: string
          merchant: string | null
          notes: string | null
          paid_by: string
          payment_method: string
          receipt_url: string | null
          reporter_email: string
          reporter_name: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_extracted?: Json | null
          amount_original?: number | null
          amount_usd: number
          category?: string | null
          city_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          expense_date?: string
          id?: string
          merchant?: string | null
          notes?: string | null
          paid_by?: string
          payment_method?: string
          receipt_url?: string | null
          reporter_email: string
          reporter_name?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_extracted?: Json | null
          amount_original?: number | null
          amount_usd?: number
          category?: string | null
          city_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          expense_date?: string
          id?: string
          merchant?: string | null
          notes?: string | null
          paid_by?: string
          payment_method?: string
          receipt_url?: string | null
          reporter_email?: string
          reporter_name?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      geo_cell_events: {
        Row: {
          actor_email: string | null
          actor_id: string | null
          cell_id: string
          changes: string[]
          created_at: string
          id: string
          origin: string
        }
        ComputedFields: never
        Insert: {
          actor_email?: string | null
          actor_id?: string | null
          cell_id: string
          changes: string[]
          created_at?: string
          id?: string
          origin: string
        }
        Update: {
          actor_email?: string | null
          actor_id?: string | null
          cell_id?: string
          changes?: string[]
          created_at?: string
          id?: string
          origin?: string
        }
        Relationships: [
          {
            foreignKeyName: "geo_cell_events_cell_id_fkey"
            columns: ["cell_id"]
            isOneToOne: false
            referencedRelation: "geo_cells"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_cells: {
        Row: {
          analysis_edited: boolean
          analysis_notes: string | null
          attempts: number
          brand_mentioned: boolean | null
          brand_position: number | null
          citations: NonNullable<Json>
          claimed_at: string | null
          collected_at: string | null
          competitors: NonNullable<Json>
          created_at: string
          error_message: string | null
          has_order: boolean | null
          id: string
          is_valid: boolean
          model: string | null
          month: string
          platform: string
          question_id: number
          response_text: string | null
          source: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_edited?: boolean
          analysis_notes?: string | null
          attempts?: number
          brand_mentioned?: boolean | null
          brand_position?: number | null
          citations?: NonNullable<Json>
          claimed_at?: string | null
          collected_at?: string | null
          competitors?: NonNullable<Json>
          created_at?: string
          error_message?: string | null
          has_order?: boolean | null
          id?: string
          is_valid?: boolean
          model?: string | null
          month: string
          platform: string
          question_id: number
          response_text?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          analysis_edited?: boolean
          analysis_notes?: string | null
          attempts?: number
          brand_mentioned?: boolean | null
          brand_position?: number | null
          citations?: NonNullable<Json>
          claimed_at?: string | null
          collected_at?: string | null
          competitors?: NonNullable<Json>
          created_at?: string
          error_message?: string | null
          has_order?: boolean | null
          id?: string
          is_valid?: boolean
          model?: string | null
          month?: string
          platform?: string
          question_id?: number
          response_text?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "geo_cells_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "geo_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_collect_tickets: {
        Row: {
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
        }
        Update: {
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      geo_questions: {
        Row: {
          id: number
          prompt: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          id: number
          prompt: string
          topic: string
        }
        Update: {
          id?: number
          prompt?: string
          topic?: string
        }
        Relationships: []
      }
      geo_v2_cells: {
        Row: {
          analysis_edited: boolean
          analysis_notes: string | null
          attempts: number
          brand_mentioned: boolean | null
          brand_recommended: boolean | null
          citations: NonNullable<Json>
          claimed_at: string | null
          collected_at: string | null
          created_at: string
          domain_cited: boolean | null
          error_message: string | null
          id: string
          imported: boolean
          is_valid: boolean
          model: string | null
          period: string
          platform: string
          question_id: number
          response_text: string | null
          source: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_edited?: boolean
          analysis_notes?: string | null
          attempts?: number
          brand_mentioned?: boolean | null
          brand_recommended?: boolean | null
          citations?: NonNullable<Json>
          claimed_at?: string | null
          collected_at?: string | null
          created_at?: string
          domain_cited?: boolean | null
          error_message?: string | null
          id?: string
          imported?: boolean
          is_valid?: boolean
          model?: string | null
          period: string
          platform: string
          question_id: number
          response_text?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          analysis_edited?: boolean
          analysis_notes?: string | null
          attempts?: number
          brand_mentioned?: boolean | null
          brand_recommended?: boolean | null
          citations?: NonNullable<Json>
          claimed_at?: string | null
          collected_at?: string | null
          created_at?: string
          domain_cited?: boolean | null
          error_message?: string | null
          id?: string
          imported?: boolean
          is_valid?: boolean
          model?: string | null
          period?: string
          platform?: string
          question_id?: number
          response_text?: string | null
          source?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "geo_v2_cells_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "geo_v2_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_v2_questions: {
        Row: {
          id: number
          intent: string
          prompt: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          id: number
          intent: string
          prompt: string
          topic: string
        }
        Update: {
          id?: number
          intent?: string
          prompt?: string
          topic?: string
        }
        Relationships: []
      }
      host_stats: {
        Row: {
          avg_turn_length_seconds: number
          created_at: string
          display_name: string
          host_key: string
          id: string
          last_computed_at: string
          lexical_richness: number
          top_fillers: NonNullable<Json>
          top_topics: NonNullable<Json>
          top_words: NonNullable<Json>
          total_seconds_spoken: number
          total_turns: number
          total_words: number
          unique_words: number
          updated_at: string
          videos_analyzed: number
        }
        ComputedFields: never
        Insert: {
          avg_turn_length_seconds?: number
          created_at?: string
          display_name: string
          host_key: string
          id?: string
          last_computed_at?: string
          lexical_richness?: number
          top_fillers?: NonNullable<Json>
          top_topics?: NonNullable<Json>
          top_words?: NonNullable<Json>
          total_seconds_spoken?: number
          total_turns?: number
          total_words?: number
          unique_words?: number
          updated_at?: string
          videos_analyzed?: number
        }
        Update: {
          avg_turn_length_seconds?: number
          created_at?: string
          display_name?: string
          host_key?: string
          id?: string
          last_computed_at?: string
          lexical_richness?: number
          top_fillers?: NonNullable<Json>
          top_topics?: NonNullable<Json>
          top_words?: NonNullable<Json>
          total_seconds_spoken?: number
          total_turns?: number
          total_words?: number
          unique_words?: number
          updated_at?: string
          videos_analyzed?: number
        }
        Relationships: []
      }
      influencer_posts: {
        Row: {
          author_followers: number | null
          author_handle: string | null
          author_name: string | null
          campaign_slug: string
          category: string
          comments: number | null
          created_at: string
          external_id: string
          hashtags: string[] | null
          id: string
          likes: number | null
          platform: string
          published_at: string | null
          shares: number | null
          synced_at: string
          text: string | null
          thumbnail: string | null
          url: string | null
          views: number | null
        }
        ComputedFields: never
        Insert: {
          author_followers?: number | null
          author_handle?: string | null
          author_name?: string | null
          campaign_slug?: string
          category?: string
          comments?: number | null
          created_at?: string
          external_id: string
          hashtags?: string[] | null
          id?: string
          likes?: number | null
          platform: string
          published_at?: string | null
          shares?: number | null
          synced_at?: string
          text?: string | null
          thumbnail?: string | null
          url?: string | null
          views?: number | null
        }
        Update: {
          author_followers?: number | null
          author_handle?: string | null
          author_name?: string | null
          campaign_slug?: string
          category?: string
          comments?: number | null
          created_at?: string
          external_id?: string
          hashtags?: string[] | null
          id?: string
          likes?: number | null
          platform?: string
          published_at?: string | null
          shares?: number | null
          synced_at?: string
          text?: string | null
          thumbnail?: string | null
          url?: string | null
          views?: number | null
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          email: string
          id: string
          is_active: boolean
          subscribed_at: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          is_active?: boolean
          subscribed_at?: string
        }
        Update: {
          email?: string
          id?: string
          is_active?: boolean
          subscribed_at?: string
        }
        Relationships: []
      }
      press_requests: {
        Row: {
          created_at: string
          email: string
          event: string | null
          full_name: string
          id: string
          message: string
          outlet: string
          phone: string | null
          preferred_date: string | null
          request_type: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          event?: string | null
          full_name: string
          id?: string
          message: string
          outlet: string
          phone?: string | null
          preferred_date?: string | null
          request_type: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          event?: string | null
          full_name?: string
          id?: string
          message?: string
          outlet?: string
          phone?: string | null
          preferred_date?: string | null
          request_type?: string
          status?: string
        }
        Relationships: []
      }
      trip_activities: {
        Row: {
          activity_date: string | null
          activity_time: string | null
          activity_type: string
          airline: string | null
          arrival_time: string | null
          cabin_class: string | null
          city_id: string
          cost_breakdown: Json | null
          cost_estimate_usd: number | null
          cost_justification: string | null
          cost_usd: number | null
          created_at: string
          departure_time: string | null
          description: string | null
          duration: string | null
          flight_number: string | null
          id: string
          location: string | null
          metadata: Json | null
          position: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_date?: string | null
          activity_time?: string | null
          activity_type: string
          airline?: string | null
          arrival_time?: string | null
          cabin_class?: string | null
          city_id: string
          cost_breakdown?: Json | null
          cost_estimate_usd?: number | null
          cost_justification?: string | null
          cost_usd?: number | null
          created_at?: string
          departure_time?: string | null
          description?: string | null
          duration?: string | null
          flight_number?: string | null
          id?: string
          location?: string | null
          metadata?: Json | null
          position?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          activity_date?: string | null
          activity_time?: string | null
          activity_type?: string
          airline?: string | null
          arrival_time?: string | null
          cabin_class?: string | null
          city_id?: string
          cost_breakdown?: Json | null
          cost_estimate_usd?: number | null
          cost_justification?: string | null
          cost_usd?: number | null
          created_at?: string
          departure_time?: string | null
          description?: string | null
          duration?: string | null
          flight_number?: string | null
          id?: string
          location?: string | null
          metadata?: Json | null
          position?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_activities_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "trip_cities"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_cities: {
        Row: {
          accommodation_address: string | null
          accommodation_name: string | null
          accommodation_notes: string | null
          accommodation_status: string
          booking_url: string | null
          city: string
          country: string | null
          created_at: string
          distance_to_airport_km: number | null
          distance_to_stadium_km: number | null
          end_date: string
          hotel_cost_usd: number | null
          hotel_price_range: string | null
          id: string
          nightly_rate_usd: number | null
          nights: number | null
          position: number
          start_date: string
          updated_at: string
          vibe: string | null
        }
        ComputedFields: never
        Insert: {
          accommodation_address?: string | null
          accommodation_name?: string | null
          accommodation_notes?: string | null
          accommodation_status?: string
          booking_url?: string | null
          city: string
          country?: string | null
          created_at?: string
          distance_to_airport_km?: number | null
          distance_to_stadium_km?: number | null
          end_date: string
          hotel_cost_usd?: number | null
          hotel_price_range?: string | null
          id?: string
          nightly_rate_usd?: number | null
          nights?: number | null
          position: number
          start_date: string
          updated_at?: string
          vibe?: string | null
        }
        Update: {
          accommodation_address?: string | null
          accommodation_name?: string | null
          accommodation_notes?: string | null
          accommodation_status?: string
          booking_url?: string | null
          city?: string
          country?: string | null
          created_at?: string
          distance_to_airport_km?: number | null
          distance_to_stadium_km?: number | null
          end_date?: string
          hotel_cost_usd?: number | null
          hotel_price_range?: string | null
          id?: string
          nightly_rate_usd?: number | null
          nights?: number | null
          position?: number
          start_date?: string
          updated_at?: string
          vibe?: string | null
        }
        Relationships: []
      }
      trip_comments: {
        Row: {
          activity_id: string | null
          author_email: string
          author_name: string | null
          city_id: string | null
          content: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id?: string | null
          author_email: string
          author_name?: string | null
          city_id?: string | null
          content: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          activity_id?: string | null
          author_email?: string
          author_name?: string | null
          city_id?: string | null
          content?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_comments_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "trip_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_comments_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "trip_cities"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_settings: {
        Row: {
          bcv_to_usd_rate: number
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bcv_to_usd_rate?: number
          id?: string
          updated_at?: string
        }
        Update: {
          bcv_to_usd_rate?: number
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      trip_sponsors: {
        Row: {
          amount_usd_bcv: number
          category: string | null
          commission_pct: number
          created_at: string
          id: string
          name: string
          notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_usd_bcv?: number
          category?: string | null
          commission_pct?: number
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_usd_bcv?: number
          category?: string | null
          commission_pct?: number
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      web_daily_stats: {
        Row: {
          bot: boolean
          campaign: string
          channel: string
          count: number
          country: string
          day: string
          kind: string
          landing: boolean
          path: string
          source: string
        }
        ComputedFields: never
        Insert: {
          bot?: boolean
          campaign?: string
          channel: string
          count?: number
          country?: string
          day: string
          kind: string
          landing?: boolean
          path: string
          source: string
        }
        Update: {
          bot?: boolean
          campaign?: string
          channel?: string
          count?: number
          country?: string
          day?: string
          kind?: string
          landing?: boolean
          path?: string
          source?: string
        }
        Relationships: []
      }
      yt_ingest_log: {
        Row: {
          created_at: string
          id: string
          message: string | null
          metadata: Json | null
          status: string
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          metadata?: Json | null
          status: string
          video_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          metadata?: Json | null
          status?: string
          video_id?: string | null
        }
        Relationships: []
      }
      yt_job_tickets: {
        Row: {
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
        }
        Update: {
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      yt_speaker_snapshots: {
        Row: {
          id: string
          label: string
          seconds: number
          speaker: string
          taken_at: string
          turns: number
          video_id: string
          words: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          label: string
          seconds?: number
          speaker: string
          taken_at?: string
          turns?: number
          video_id: string
          words?: number
        }
        Update: {
          id?: string
          label?: string
          seconds?: number
          speaker?: string
          taken_at?: string
          turns?: number
          video_id?: string
          words?: number
        }
        Relationships: []
      }
      yt_transcript_chunks: {
        Row: {
          chunk_index: number
          created_at: string
          embedding: string | null
          end_seconds: number
          id: string
          manual_override: boolean
          speaker: string | null
          speaker_confidence: number | null
          start_seconds: number
          text: string
          text_tsv: unknown
          video_id: string
        }
        ComputedFields: never
        Insert: {
          chunk_index: number
          created_at?: string
          embedding?: string | null
          end_seconds: number
          id?: string
          manual_override?: boolean
          speaker?: string | null
          speaker_confidence?: number | null
          start_seconds: number
          text: string
          text_tsv?: never
          video_id: string
        }
        Update: {
          chunk_index?: number
          created_at?: string
          embedding?: string | null
          end_seconds?: number
          id?: string
          manual_override?: boolean
          speaker?: string | null
          speaker_confidence?: number | null
          start_seconds?: number
          text?: string
          text_tsv?: never
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "yt_transcript_chunks_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "yt_videos"
            referencedColumns: ["video_id"]
          },
        ]
      }
      yt_videos: {
        Row: {
          created_at: string
          description: string | null
          duration_seconds: number | null
          id: string
          indexed_at: string | null
          is_available: boolean
          kind: string
          published_at: string | null
          thumbnail_url: string | null
          title: string
          transcript_hash: string | null
          updated_at: string
          video_id: string
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          indexed_at?: string | null
          is_available?: boolean
          kind: string
          published_at?: string | null
          thumbnail_url?: string | null
          title: string
          transcript_hash?: string | null
          updated_at?: string
          video_id: string
          view_count?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          indexed_at?: string | null
          is_available?: boolean
          kind?: string
          published_at?: string | null
          thumbnail_url?: string | null
          title?: string
          transcript_hash?: string | null
          updated_at?: string
          video_id?: string
          view_count?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apify_metrics_by_month: {
        Args: { p_handle: string; p_platform: string }
        Returns: {
          comments: number
          key: string
          label: string
          last_sync: string
          likes: number
          shares: number
          videos: number
          views: number
        }[]
      }
      cleanup_duplicate_expense_reports: {
        Args: Record<PropertyKey, never>
        Returns: {
          deleted_count: number
        }[]
      }
      geo_admin_open_month: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      geo_caracas_month: { Args: Record<PropertyKey, never>; Returns: string }
      geo_consume_collect_ticket: {
        Args: { p_ticket: string }
        Returns: boolean
      }
      geo_issue_collect_ticket: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      geo_monthly_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          answered: number
          cells: number
          first_place: number
          mentions: number
          month: string
          ordered: number
          platform: string
          top3: number
          valid: number
        }[]
      }
      geo_open_month: { Args: Record<PropertyKey, never>; Returns: number }
      geo_v2_admin_import: {
        Args: { p_period: string; p_rows: Json }
        Returns: Json
      }
      geo_v2_admin_open_period: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_cron_refresh_digests: {
        Args: { p_target: string }
        Returns: string[]
      }
      get_diarization_status: {
        Args: { limit_count?: number }
        Returns: {
          chunks_with_speaker: number
          duration_seconds: number
          invitado_chunks: number
          jhon_chunks: number
          juan_chunks: number
          title: string
          total_chunks: number
          video_id: string
        }[]
      }
      get_pan_access_context: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_videos_without_transcription: {
        Args: { limit_count?: number }
        Returns: {
          duration_seconds: number
          title: string
          video_id: string
        }[]
      }
      is_allowed_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_brand_client: { Args: Record<PropertyKey, never>; Returns: boolean }
      pan_qa_begin: {
        Args: { p_admin: string }
        Returns: {
          email: string
          planned_user_id: string
          run_id: string
        }[]
      }
      pan_qa_close: {
        Args: { p_admin: string; p_run: string }
        Returns: string
      }
      pan_qa_confirm: {
        Args: { p_admin: string; p_run: string }
        Returns: string
      }
      pan_qa_mark_banned: {
        Args: { p_admin: string; p_run: string }
        Returns: string
      }
      pan_qa_record_created: {
        Args: { p_admin: string; p_created: string; p_run: string }
        Returns: string
      }
      pan_qa_revoke: {
        Args: { p_admin: string; p_run: string }
        Returns: number
      }
      pan_qa_status: {
        Args: { p_admin: string }
        Returns: {
          actual_user_id: string
          admin_user_id: string
          auth_user_present: boolean
          banned: boolean
          candidate_user_id: string
          email: string
          planned_user_id: string
          run_id: string
          state: string
        }[]
      }
      user_has_brand_access: { Args: { _brand_id: string }; Returns: boolean }
      web_stats_record: {
        Args: {
          p_bot: boolean
          p_campaign: string
          p_channel: string
          p_country: string
          p_kind: string
          p_landing: boolean
          p_path: string
          p_source: string
        }
        Returns: undefined
      }
      web_stats_report: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      yt_catalog_set_availability: {
        Args: { p_available: boolean; p_ids: string[] }
        Returns: number
      }
      yt_catalog_upsert: { Args: { p_rows: Json }; Returns: Json }
      yt_consume_job_ticket: { Args: { p_ticket: string }; Returns: boolean }
      yt_episode_speaker_compare: {
        Args: { p_label: string }
        Returns: {
          published_at: string
          seconds_after: number
          seconds_before: number
          speaker: string
          thumbnail_url: string
          title: string
          video_id: string
          words_after: number
          words_before: number
        }[]
      }
      yt_episode_speaker_stats: {
        Args: { p_video_id?: string }
        Returns: {
          published_at: string
          seconds: number
          speaker: string
          thumbnail_url: string
          title: string
          turns: number
          video_id: string
          words: number
        }[]
      }
      yt_import_transcript: {
        Args: {
          p_actor: string
          p_chunks: Json
          p_hash: string
          p_source: string
          p_video_id: string
        }
        Returns: string
      }
      yt_issue_job_ticket: { Args: Record<PropertyKey, never>; Returns: string }
      yt_pending_transcripts: {
        Args: { p_limit: number }
        Returns: {
          duration_seconds: number
          kind: string
          published_at: string
          title: string
          video_id: string
        }[]
      }
      yt_public_transcript: {
        Args: { p_video_id: string }
        Returns: {
          end_seconds: number
          start_seconds: number
          text: string
        }[]
      }
      yt_public_transcript_episodes: {
        Args: Record<PropertyKey, never>
        Returns: {
          duration_seconds: number
          published_at: string
          title: string
          video_id: string
        }[]
      }
      yt_search_chunks: {
        Args: {
          filter_kind?: string
          match_count?: number
          query_embedding: string
        }
        Returns: {
          chunk_id: string
          end_seconds: number
          kind: string
          published_at: string
          similarity: number
          start_seconds: number
          text: string
          thumbnail_url: string
          title: string
          video_id: string
        }[]
      }
      yt_search_chunks_fts: {
        Args: { filter_kind?: string; match_count?: number; query_text: string }
        Returns: {
          chunk_id: string
          end_seconds: number
          kind: string
          published_at: string
          rank: number
          start_seconds: number
          text: string
          thumbnail_url: string
          title: string
          video_id: string
        }[]
      }
      yt_search_chunks_grouped: {
        Args: {
          filter_kind?: string
          match_count?: number
          per_video_limit?: number
          query_text: string
        }
        Returns: {
          best_rank: number
          chunks: Json
          kind: string
          match_count_total: number
          published_at: string
          thumbnail_url: string
          title: string
          video_id: string
        }[]
      }
      yt_transcript_coverage: {
        Args: Record<PropertyKey, never>
        Returns: {
          available: number
          indexed_without_chunks: number
          kind: string
          newest_published: string
          pending: number
          total: number
          with_transcript: number
        }[]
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
