import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      pets: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          type: string;
          breed: string | null;
          age: number | null;
          weight: number | null;
          gender: string | null;
          personality: string | null;
          favorite_activity: string | null;
          photo_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          type: string;
          breed?: string | null;
          age?: number | null;
          weight?: number | null;
          gender?: string | null;
          personality?: string | null;
          favorite_activity?: string | null;
          photo_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          type?: string;
          breed?: string | null;
          age?: number | null;
          weight?: number | null;
          gender?: string | null;
          personality?: string | null;
          favorite_activity?: string | null;
          photo_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      achievements: {
        Row: {
          id: string;
          pet_id: string;
          title: string;
          description: string | null;
          category: string;
          icon: string;
          date_achieved: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          pet_id: string;
          title: string;
          description?: string | null;
          category: string;
          icon?: string;
          date_achieved?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          pet_id?: string;
          title?: string;
          description?: string | null;
          category?: string;
          icon?: string;
          date_achieved?: string;
          created_at?: string;
        };
      };
      photo_challenges: {
        Row: {
          id: string;
          pet_id: string;
          image_url: string;
          caption: string | null;
          challenge_type: string;
          likes: number;
          upload_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          pet_id: string;
          image_url: string;
          caption?: string | null;
          challenge_type?: string;
          likes?: number;
          upload_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          pet_id?: string;
          image_url?: string;
          caption?: string | null;
          challenge_type?: string;
          likes?: number;
          upload_date?: string;
          created_at?: string;
        };
      };
      compliments: {
        Row: {
          id: string;
          pet_id: string;
          text: string;
          category: string;
          date_given: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          pet_id: string;
          text: string;
          category: string;
          date_given?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          pet_id?: string;
          text?: string;
          category?: string;
          date_given?: string;
          created_at?: string;
        };
      };
      health_tips: {
        Row: {
          id: string;
          pet_id: string | null;
          title: string;
          description: string;
          category: string;
          breed_specific: boolean;
          urgency: string;
          is_bookmarked: boolean;
          is_completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          pet_id?: string | null;
          title: string;
          description: string;
          category: string;
          breed_specific?: boolean;
          urgency?: string;
          is_bookmarked?: boolean;
          is_completed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          pet_id?: string | null;
          title?: string;
          description?: string;
          category?: string;
          breed_specific?: boolean;
          urgency?: string;
          is_bookmarked?: boolean;
          is_completed?: boolean;
          created_at?: string;
        };
      };
      bonding_activities: {
        Row: {
          id: string;
          pet_id: string | null;
          title: string;
          description: string;
          duration: string;
          difficulty: string;
          category: string;
          breed_specific: boolean;
          is_completed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          pet_id?: string | null;
          title: string;
          description: string;
          duration?: string;
          difficulty?: string;
          category: string;
          breed_specific?: boolean;
          is_completed?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          pet_id?: string | null;
          title?: string;
          description?: string;
          duration?: string;
          difficulty?: string;
          category?: string;
          breed_specific?: boolean;
          is_completed?: boolean;
          created_at?: string;
        };
      };
      chat_sessions: {
        Row: {
          id: string;
          pet_id: string;
          title: string | null;
          created_at: string;
          last_activity: string;
        };
        Insert: {
          id?: string;
          pet_id: string;
          title?: string | null;
          created_at?: string;
          last_activity?: string;
        };
        Update: {
          id?: string;
          pet_id?: string;
          title?: string | null;
          created_at?: string;
          last_activity?: string;
        };
      };
      chat_messages: {
        Row: {
          id: string;
          session_id: string;
          message_type: string;
          content: string;
          timestamp: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          message_type: string;
          content: string;
          timestamp?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          message_type?: string;
          content?: string;
          timestamp?: string;
        };
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          daily_compliment_enabled: boolean;
          notification_preferences: any;
          theme_preferences: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          daily_compliment_enabled?: boolean;
          notification_preferences?: any;
          theme_preferences?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          daily_compliment_enabled?: boolean;
          notification_preferences?: any;
          theme_preferences?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}