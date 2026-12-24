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
  public: {
    Tables: {
      ai_usage_logs: {
        Row: {
          cached_input_tokens: number
          created_at: string
          document_id: string | null
          duration_ms: number | null
          error_message: string | null
          estimated_cost_usd: number
          feature: string
          id: string
          idempotency_key: string | null
          input_tokens: number
          model: string
          output_tokens: number
          provider: string
          request_id: string
          status: string
          user_id: string | null
        }
        Insert: {
          cached_input_tokens?: number
          created_at?: string
          document_id?: string | null
          duration_ms?: number | null
          error_message?: string | null
          estimated_cost_usd?: number
          feature: string
          id?: string
          idempotency_key?: string | null
          input_tokens?: number
          model: string
          output_tokens?: number
          provider: string
          request_id: string
          status: string
          user_id?: string | null
        }
        Update: {
          cached_input_tokens?: number
          created_at?: string
          document_id?: string | null
          duration_ms?: number | null
          error_message?: string | null
          estimated_cost_usd?: number
          feature?: string
          id?: string
          idempotency_key?: string | null
          input_tokens?: number
          model?: string
          output_tokens?: number
          provider?: string
          request_id?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_logs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_feedback: {
        Row: {
          created_at: string
          document_id: string | null
          feedback_text: string | null
          feature: string
          helpful: boolean
          id: string
          model: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          document_id?: string | null
          feedback_text?: string | null
          feature: string
          helpful: boolean
          id?: string
          model: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          document_id?: string | null
          feedback_text?: string | null
          feature?: string
          helpful?: boolean
          id?: string
          model?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_feedback_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_usage: {
        Row: {
          captured_at: string
          id: string
          model: string
          provider: string
          raw_reset_requests: string | null
          raw_reset_tokens: string | null
          remaining_requests: number | null
          remaining_tokens: number | null
          request_limit: number | null
          reset_requests_at: string | null
          reset_tokens_at: string | null
          scope: string
          source_type: string
          token_limit: number | null
        }
        Insert: {
          captured_at?: string
          id?: string
          model: string
          provider: string
          raw_reset_requests?: string | null
          raw_reset_tokens?: string | null
          remaining_requests?: number | null
          remaining_tokens?: number | null
          request_limit?: number | null
          reset_requests_at?: string | null
          reset_tokens_at?: string | null
          scope?: string
          source_type?: string
          token_limit?: number | null
        }
        Update: {
          captured_at?: string
          id?: string
          model?: string
          provider?: string
          raw_reset_requests?: string | null
          raw_reset_tokens?: string | null
          remaining_requests?: number | null
          remaining_tokens?: number | null
          request_limit?: number | null
          reset_requests_at?: string | null
          reset_tokens_at?: string | null
          scope?: string
          source_type?: string
          token_limit?: number | null
        }
        Relationships: []
      }
      system_circuit_breakers: {
        Row: {
          description: string | null
          enabled: boolean
          key: string
          updated_at: string
        }
        Insert: {
          description?: string | null
          enabled?: boolean
          key: string
          updated_at?: string
        }
        Update: {
          description?: string | null
          enabled?: boolean
          key?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          citations: Json | null
          content: string
          created_at: string
          document_id: string
          id: string
          role: Database["public"]["Enums"]["chat_role"]
          user_id: string
        }
        Insert: {
          citations?: Json | null
          content: string
          created_at?: string
          document_id: string
          id?: string
          role: Database["public"]["Enums"]["chat_role"]
          user_id: string
        }
        Update: {
          citations?: Json | null
          content?: string
          created_at?: string
          document_id?: string
          id?: string
          role?: Database["public"]["Enums"]["chat_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      document_chunks: {
        Row: {
          chunk_text: string
          created_at: string
          document_id: string
          embedding: string | null
          id: string
          order_index: number
          user_id: string
        }
        Insert: {
          chunk_text: string
          created_at?: string
          document_id: string
          embedding?: string | null
          id?: string
          order_index?: number
          user_id: string
        }
        Update: {
          chunk_text?: string
          created_at?: string
          document_id?: string
          embedding?: string | null
          id?: string
          order_index?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          content_hash: string | null
          created_at: string
          error_code: string | null
          id: string
          raw_text: string | null
          source_type: Database["public"]["Enums"]["document_source"]
          source_url: string | null
          status: Database["public"]["Enums"]["document_status"]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content_hash?: string | null
          created_at?: string
          error_code?: string | null
          id?: string
          raw_text?: string | null
          source_type: Database["public"]["Enums"]["document_source"]
          source_url?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content_hash?: string | null
          created_at?: string
          error_code?: string | null
          id?: string
          raw_text?: string | null
          source_type?: Database["public"]["Enums"]["document_source"]
          source_url?: string | null
          status?: Database["public"]["Enums"]["document_status"]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      flashcards: {
        Row: {
          back: string
          created_at: string
          document_id: string
          front: string
          id: string
          order_index: number
          user_id: string
        }
        Insert: {
          back: string
          created_at?: string
          document_id: string
          front: string
          id?: string
          order_index?: number
          user_id: string
        }
        Update: {
          back?: string
          created_at?: string
          document_id?: string
          front?: string
          id?: string
          order_index?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcards_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      flashcard_reviews: {
        Row: {
          box: number
          created_at: string
          document_id: string
          due_at: string
          flashcard_id: string
          id: string
          last_result: string | null
          review_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          box?: number
          created_at?: string
          document_id: string
          due_at?: string
          flashcard_id: string
          id?: string
          last_result?: string | null
          review_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          box?: number
          created_at?: string
          document_id?: string
          due_at?: string
          flashcard_id?: string
          id?: string
          last_result?: string | null
          review_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "flashcard_reviews_flashcard_id_fkey"
            columns: ["flashcard_id"]
            isOneToOne: false
            referencedRelation: "flashcards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flashcard_reviews_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          created_at: string
          document_id: string | null
          error: string | null
          id: string
          idempotency_key: string | null
          kind: Database["public"]["Enums"]["job_kind"]
          payload: Json | null
          progress: number
          status: Database["public"]["Enums"]["job_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_id?: string | null
          error?: string | null
          id?: string
          idempotency_key?: string | null
          kind: Database["public"]["Enums"]["job_kind"]
          payload?: Json | null
          progress?: number
          status?: Database["public"]["Enums"]["job_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_id?: string | null
          error?: string | null
          id?: string
          idempotency_key?: string | null
          kind?: Database["public"]["Enums"]["job_kind"]
          payload?: Json | null
          progress?: number
          status?: Database["public"]["Enums"]["job_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          created_at: string
          document_id: string
          id: string
          markdown: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          markdown?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          markdown?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      podcasts: {
        Row: {
          audio_path: string | null
          audio_url: string | null
          created_at: string
          document_id: string
          id: string
          script: string | null
          status: Database["public"]["Enums"]["podcast_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          audio_path?: string | null
          audio_url?: string | null
          created_at?: string
          document_id: string
          id?: string
          script?: string | null
          status?: Database["public"]["Enums"]["podcast_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          audio_path?: string | null
          audio_url?: string | null
          created_at?: string
          document_id?: string
          id?: string
          script?: string | null
          status?: Database["public"]["Enums"]["podcast_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "podcasts_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
          tier: string | null
          daily_quota_used: number | null
          daily_quota_limit: number | null
          daily_tts_quota_used: number | null
          daily_tts_quota_limit: number | null
          quota_reset_date: string | null
          user_role: string | null
          onboarding_completed: boolean | null
          workspace_preferences: Json | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
          tier?: string | null
          daily_quota_used?: number | null
          daily_quota_limit?: number | null
          daily_tts_quota_used?: number | null
          daily_tts_quota_limit?: number | null
          quota_reset_date?: string | null
          user_role?: string | null
          onboarding_completed?: boolean | null
          workspace_preferences?: Json | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
          tier?: string | null
          daily_quota_used?: number | null
          daily_quota_limit?: number | null
          daily_tts_quota_used?: number | null
          daily_tts_quota_limit?: number | null
          quota_reset_date?: string | null
          user_role?: string | null
          onboarding_completed?: boolean | null
          workspace_preferences?: Json | null
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          answers: Json
          created_at: string
          id: string
          quiz_id: string
          score: number
          total: number
          user_id: string
        }
        Insert: {
          answers?: Json
          created_at?: string
          id?: string
          quiz_id: string
          score?: number
          total?: number
          user_id: string
        }
        Update: {
          answers?: Json
          created_at?: string
          id?: string
          quiz_id?: string
          score?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          choices: Json | null
          correct: string
          created_at: string
          explanation: string | null
          id: string
          order_index: number
          question: string
          quiz_id: string
          type: Database["public"]["Enums"]["question_type"]
          user_id: string
        }
        Insert: {
          choices?: Json | null
          correct: string
          created_at?: string
          explanation?: string | null
          id?: string
          order_index?: number
          question: string
          quiz_id: string
          type: Database["public"]["Enums"]["question_type"]
          user_id: string
        }
        Update: {
          choices?: Json | null
          correct?: string
          created_at?: string
          explanation?: string | null
          id?: string
          order_index?: number
          question?: string
          quiz_id?: string
          type?: Database["public"]["Enums"]["question_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          document_id: string
          id: string
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_id: string
          id?: string
          title?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_events: {
        Row: {
          event_id: string
          event_name: string
          id: string
          outcome: string | null
          payload: Json
          received_at: string
          user_id: string | null
          webhook_id: string | null
        }
        Insert: {
          event_id: string
          event_name: string
          id?: string
          outcome?: string | null
          payload: Json
          received_at?: string
          user_id?: string | null
          webhook_id?: string | null
        }
        Update: {
          event_id?: string
          event_name?: string
          id?: string
          outcome?: string | null
          payload?: Json
          received_at?: string
          user_id?: string | null
          webhook_id?: string | null
        }
        Relationships: []
      }
      note_sections: {
        Row: {
          created_at: string
          document_id: string
          error: string | null
          id: string
          idx: number
          markdown: string
          model: string | null
          status: "pending" | "running" | "done" | "failed"
          total: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_id: string
          error?: string | null
          id?: string
          idx: number
          markdown?: string
          model?: string | null
          status?: "pending" | "running" | "done" | "failed"
          total: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          error?: string | null
          id?: string
          idx?: number
          markdown?: string
          model?: string | null
          status?: "pending" | "running" | "done" | "failed"
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "note_sections_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          ends_at: string | null
          id: string
          plan: string | null
          provider: string
          provider_customer_id: string | null
          provider_subscription_id: string
          renews_at: string | null
          status: string
          synced_at: string
          trial_ends_at: string | null
          updated_at: string
          user_id: string
          variant_id: string | null
        }
        Insert: {
          created_at?: string
          ends_at?: string | null
          id?: string
          plan?: string | null
          provider?: string
          provider_customer_id?: string | null
          provider_subscription_id: string
          renews_at?: string | null
          status: string
          synced_at?: string
          trial_ends_at?: string | null
          updated_at: string
          user_id: string
          variant_id?: string | null
        }
        Update: {
          created_at?: string
          ends_at?: string | null
          id?: string
          plan?: string | null
          provider?: string
          provider_customer_id?: string | null
          provider_subscription_id?: string
          renews_at?: string | null
          status?: string
          synced_at?: string
          trial_ends_at?: string | null
          updated_at?: string
          user_id?: string
          variant_id?: string | null
        }
        Relationships: []
      }
      // Service-role only: clients have no grants on this table (use the
      // list_my_api_keys RPC). Ciphertext/IV columns are deliberately omitted.
      user_api_keys: {
        Row: {
          created_at: string
          id: string
          last4: string
          provider: "groq" | "gemini" | "openai"
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last4: string
          provider: "groq" | "gemini" | "openai"
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last4?: string
          provider?: "groq" | "gemini" | "openai"
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      consume_byok_rate_limit: {
        Args: {
          p_user_id: string
          p_bucket: string
          p_limit: number
          p_window_seconds: number
        }
        Returns: boolean
      }
      consume_daily_quota: {
        Args: {
          p_user_id: string
          p_cost?: number
        }
        Returns: boolean
      }
      consume_daily_tts_quota: {
        Args: {
          p_user_id: string
          p_cost?: number
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_my_api_keys: {
        Args: Record<PropertyKey, never>
        Returns: {
          last4: string
          provider: string
          updated_at: string
        }[]
      }
      match_document_chunks: {
        Args: {
          _document_id: string
          _match_count?: number
          _query_embedding: string
        }
        Returns: {
          chunk_text: string
          id: string
          order_index: number
          similarity: number
        }[]
      }
      refund_daily_quota: {
        Args: {
          p_user_id: string
          p_cost?: number
        }
        Returns: boolean
      }
      refund_daily_tts_quota: {
        Args: {
          p_user_id: string
          p_cost?: number
        }
        Returns: boolean
      }
      replace_document_derivatives: {
        Args: {
          p_document_id: string
          p_user_id: string
          p_flashcards: Json
          p_quiz: Json
          p_questions: Json
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
      chat_role: "user" | "assistant" | "system"
      document_source: "pdf" | "docx" | "text" | "audio" | "video" | "youtube"
      document_status: "pending" | "processing" | "ready" | "failed"
      job_kind:
        | "ingest"
        | "generate_notes"
        | "generate_derivatives"
        | "generate_podcast"
        | "embed_chunks"
      job_status: "queued" | "running" | "succeeded" | "failed"
      podcast_status: "pending" | "generating" | "ready" | "failed"
      question_type: "mcq" | "short_answer" | "true_false"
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
      app_role: ["admin", "user"],
      chat_role: ["user", "assistant", "system"],
      document_source: ["pdf", "docx", "text", "audio", "video", "youtube"],
      document_status: ["pending", "processing", "ready", "failed"],
      job_kind: [
        "ingest",
        "generate_notes",
        "generate_derivatives",
        "generate_podcast",
        "embed_chunks",
      ],
      job_status: ["queued", "running", "succeeded", "failed"],
      podcast_status: ["pending", "generating", "ready", "failed"],
      question_type: ["mcq", "short_answer", "true_false"],
    },
  },
} as const
