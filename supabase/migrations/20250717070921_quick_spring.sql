/*
  # Pet Management System Database Schema

  1. New Tables
    - `profiles` - User profile information linked to auth.users
    - `pets` - Pet information with owner relationship
    - `achievements` - Pet achievements and milestones
    - `photo_challenges` - Pet photos and memories
    - `compliments` - Daily compliments for pets
    - `health_tips` - Health tips and recommendations
    - `bonding_activities` - Activities for pet bonding
    - `chat_sessions` - AI health chat sessions
    - `chat_messages` - Individual chat messages

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Ensure data isolation between users

  3. Features
    - Multi-pet support per user
    - Comprehensive pet profiles with breed-specific data
    - Achievement tracking system
    - Photo gallery with challenges
    - AI health chat history
    - Personalized compliments and activities
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create pets table
CREATE TABLE IF NOT EXISTS pets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('Dog', 'Cat', 'Bird', 'Fish', 'Rabbit', 'Hamster')),
  breed text,
  age integer CHECK (age >= 0 AND age <= 50),
  weight numeric(5,2) CHECK (weight > 0),
  gender text CHECK (gender IN ('male', 'female')),
  personality text,
  favorite_activity text,
  photo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('training', 'health', 'social', 'fun', 'milestone')),
  icon text DEFAULT '🏆',
  date_achieved timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create photo_challenges table
CREATE TABLE IF NOT EXISTS photo_challenges (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  image_url text NOT NULL,
  caption text,
  challenge_type text NOT NULL DEFAULT 'daily-life',
  likes integer DEFAULT 0 CHECK (likes >= 0),
  upload_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create compliments table
CREATE TABLE IF NOT EXISTS compliments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  text text NOT NULL,
  category text NOT NULL CHECK (category IN ('cute', 'funny', 'loving', 'proud', 'playful')),
  date_given date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Create health_tips table
CREATE TABLE IF NOT EXISTS health_tips (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('nutrition', 'exercise', 'grooming', 'medical', 'mental')),
  breed_specific boolean DEFAULT false,
  urgency text NOT NULL DEFAULT 'low' CHECK (urgency IN ('low', 'medium', 'high')),
  is_bookmarked boolean DEFAULT false,
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create bonding_activities table
CREATE TABLE IF NOT EXISTS bonding_activities (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  duration text NOT NULL DEFAULT '15-30 minutes',
  difficulty text NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  category text NOT NULL CHECK (category IN ('training', 'play', 'relaxation', 'exercise', 'mental')),
  breed_specific boolean DEFAULT false,
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create chat_sessions table
CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  title text,
  created_at timestamptz DEFAULT now(),
  last_activity timestamptz DEFAULT now()
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id uuid REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL,
  message_type text NOT NULL CHECK (message_type IN ('user', 'bot')),
  content text NOT NULL,
  timestamp timestamptz DEFAULT now()
);

-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  daily_compliment_enabled boolean DEFAULT true,
  notification_preferences jsonb DEFAULT '{}',
  theme_preferences jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE photo_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliments ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE bonding_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Pets policies
CREATE POLICY "Users can view own pets"
  ON pets FOR SELECT
  TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Users can insert own pets"
  ON pets FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update own pets"
  ON pets FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Users can delete own pets"
  ON pets FOR DELETE
  TO authenticated
  USING (owner_id = auth.uid());

-- Achievements policies
CREATE POLICY "Users can view achievements for own pets"
  ON achievements FOR SELECT
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert achievements for own pets"
  ON achievements FOR INSERT
  TO authenticated
  WITH CHECK (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update achievements for own pets"
  ON achievements FOR UPDATE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete achievements for own pets"
  ON achievements FOR DELETE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

-- Photo challenges policies
CREATE POLICY "Users can view photos for own pets"
  ON photo_challenges FOR SELECT
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert photos for own pets"
  ON photo_challenges FOR INSERT
  TO authenticated
  WITH CHECK (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update photos for own pets"
  ON photo_challenges FOR UPDATE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete photos for own pets"
  ON photo_challenges FOR DELETE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

-- Compliments policies
CREATE POLICY "Users can view compliments for own pets"
  ON compliments FOR SELECT
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert compliments for own pets"
  ON compliments FOR INSERT
  TO authenticated
  WITH CHECK (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update compliments for own pets"
  ON compliments FOR UPDATE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete compliments for own pets"
  ON compliments FOR DELETE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

-- Health tips policies
CREATE POLICY "Users can view health tips for own pets"
  ON health_tips FOR SELECT
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

CREATE POLICY "Users can insert health tips for own pets"
  ON health_tips FOR INSERT
  TO authenticated
  WITH CHECK (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

CREATE POLICY "Users can update health tips for own pets"
  ON health_tips FOR UPDATE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

CREATE POLICY "Users can delete health tips for own pets"
  ON health_tips FOR DELETE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

-- Bonding activities policies
CREATE POLICY "Users can view activities for own pets"
  ON bonding_activities FOR SELECT
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

CREATE POLICY "Users can insert activities for own pets"
  ON bonding_activities FOR INSERT
  TO authenticated
  WITH CHECK (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

CREATE POLICY "Users can update activities for own pets"
  ON bonding_activities FOR UPDATE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

CREATE POLICY "Users can delete activities for own pets"
  ON bonding_activities FOR DELETE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR pet_id IS NULL);

-- Chat sessions policies
CREATE POLICY "Users can view chat sessions for own pets"
  ON chat_sessions FOR SELECT
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can insert chat sessions for own pets"
  ON chat_sessions FOR INSERT
  TO authenticated
  WITH CHECK (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update chat sessions for own pets"
  ON chat_sessions FOR UPDATE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete chat sessions for own pets"
  ON chat_sessions FOR DELETE
  TO authenticated
  USING (pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()));

-- Chat messages policies
CREATE POLICY "Users can view messages for own chat sessions"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (session_id IN (
    SELECT cs.id FROM chat_sessions cs
    JOIN pets p ON cs.pet_id = p.id
    WHERE p.owner_id = auth.uid()
  ));

CREATE POLICY "Users can insert messages for own chat sessions"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (session_id IN (
    SELECT cs.id FROM chat_sessions cs
    JOIN pets p ON cs.pet_id = p.id
    WHERE p.owner_id = auth.uid()
  ));

CREATE POLICY "Users can update messages for own chat sessions"
  ON chat_messages FOR UPDATE
  TO authenticated
  USING (session_id IN (
    SELECT cs.id FROM chat_sessions cs
    JOIN pets p ON cs.pet_id = p.id
    WHERE p.owner_id = auth.uid()
  ));

CREATE POLICY "Users can delete messages for own chat sessions"
  ON chat_messages FOR DELETE
  TO authenticated
  USING (session_id IN (
    SELECT cs.id FROM chat_sessions cs
    JOIN pets p ON cs.pet_id = p.id
    WHERE p.owner_id = auth.uid()
  ));

-- User preferences policies
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete own preferences"
  ON user_preferences FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pets_owner_id ON pets(owner_id);
CREATE INDEX IF NOT EXISTS idx_achievements_pet_id ON achievements(pet_id);
CREATE INDEX IF NOT EXISTS idx_photo_challenges_pet_id ON photo_challenges(pet_id);
CREATE INDEX IF NOT EXISTS idx_compliments_pet_id ON compliments(pet_id);
CREATE INDEX IF NOT EXISTS idx_health_tips_pet_id ON health_tips(pet_id);
CREATE INDEX IF NOT EXISTS idx_bonding_activities_pet_id ON bonding_activities(pet_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_pet_id ON chat_sessions(pet_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pets_updated_at BEFORE UPDATE ON pets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  
  INSERT INTO public.user_preferences (user_id)
  VALUES (new.id);
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update chat session activity
CREATE OR REPLACE FUNCTION update_chat_session_activity()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE chat_sessions 
    SET last_activity = now() 
    WHERE id = NEW.session_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to update chat session activity when new message is added
CREATE TRIGGER update_session_activity 
    AFTER INSERT ON chat_messages 
    FOR EACH ROW 
    EXECUTE FUNCTION update_chat_session_activity();