import { supabase } from './supabaseClient';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

class AuthService {
  // Sign up new user
  async signUp(email: string, password: string, name: string): Promise<{ success: boolean; error?: string; user?: User }> {
    try {
      // First check if user already exists
      const { data: existingUser } = await supabase.auth.getUser();
      if (existingUser.user) {
        return { success: false, error: 'User is already signed in' };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name.trim()
          },
          emailRedirectTo: undefined // Disable email confirmation
        }
      });

      if (error) {
        console.error('Sign up error:', error);
        if (error.message.includes('User already registered')) {
          return { success: false, error: 'An account with this email already exists. Please sign in instead.' };
        }
        if (error.message.includes('Invalid email')) {
          return { success: false, error: 'Please enter a valid email address.' };
        }
        if (error.message.includes('Password')) {
          return { success: false, error: 'Password must be at least 6 characters long.' };
        }
        return { success: false, error: error.message };
      }

      if (data.user && !data.user.email_confirmed_at) {
        // For development, we'll treat unconfirmed users as confirmed
        console.log('User created but email not confirmed. Proceeding for development.');
      }

      if (data.user) {
        // Wait a moment for the trigger to create the profile
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Get the profile that was created by the trigger
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          // If profile doesn't exist, create it manually
          const { data: newProfile, error: createError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              email: data.user.email!,
              name: name.trim()
            })
            .select()
            .single();

          if (createError) {
            console.error('Profile creation error:', createError);
            return { success: false, error: 'Failed to create user profile' };
          }
          
          return { 
            success: true, 
            user: newProfile ? {
              id: newProfile.id,
              email: newProfile.email,
              name: newProfile.name,
              avatar_url: newProfile.avatar_url,
              created_at: newProfile.created_at,
              updated_at: newProfile.updated_at
            } : undefined
          };
        }

        return { 
          success: true, 
          user: profile ? {
            id: profile.id,
            email: profile.email,
            name: profile.name,
            avatar_url: profile.avatar_url,
            created_at: profile.created_at,
            updated_at: profile.updated_at
          } : undefined
        };
      }

      return { success: false, error: 'Failed to create account' };
    } catch (error) {
      console.error('Sign up error:', error);
      return { success: false, error: 'Failed to create account. Please try again.' };
    }
  }

  // Sign in existing user
  async signIn(email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error('Sign in error:', error);
        if (error.message.includes('Invalid login credentials')) {
          return { success: false, error: 'Invalid email or password. Please check your credentials and try again.' };
        }
        if (error.message.includes('Email not confirmed')) {
          return { success: false, error: 'Please confirm your email address before signing in.' };
        }
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Get the user profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error during sign in:', profileError);
          // If profile doesn't exist, create it
          const { data: newProfile } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              email: data.user.email!,
              name: data.user.user_metadata?.name || data.user.email!.split('@')[0]
            })
            .select()
            .single();

          return { 
            success: true, 
            user: newProfile ? {
              id: newProfile.id,
              email: newProfile.email,
              name: newProfile.name,
              avatar_url: newProfile.avatar_url,
              created_at: newProfile.created_at,
              updated_at: newProfile.updated_at
            } : undefined
          };
        }

        return { 
          success: true, 
          user: profile ? {
            id: profile.id,
            email: profile.email,
            name: profile.name,
            avatar_url: profile.avatar_url,
            created_at: profile.created_at,
            updated_at: profile.updated_at
          } : undefined
        };
      }

      return { success: false, error: 'Failed to sign in' };
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: 'Failed to sign in. Please try again.' };
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  }

  // Get current user
  async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return null;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      return profile ? {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        avatar_url: profile.avatar_url,
        created_at: profile.created_at,
        updated_at: profile.updated_at
      } : null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  // Check if user is authenticated
  async isAuthenticatedAsync(): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    return !!user;
  }

  // Update user profile
  async updateProfile(updates: { name?: string; avatar_url?: string }): Promise<{ success: boolean; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: 'Failed to update profile' };
    }
  }

  // Delete account
  async deleteAccount(): Promise<{ success: boolean; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      // Delete the user's profile (this will cascade delete all related data)
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);

      if (profileError) {
        return { success: false, error: profileError.message };
      }

      // Sign out the user
      await supabase.auth.signOut();

      return { success: true };
    } catch (error) {
      console.error('Error deleting account:', error);
      return { success: false, error: 'Failed to delete account' };
    }
  }

  // Listen to auth state changes
  onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        callback(profile ? {
          id: profile.id,
          email: profile.email,
          name: profile.name,
          avatar_url: profile.avatar_url,
          created_at: profile.created_at,
          updated_at: profile.updated_at
        } : null);
      } else {
        callback(null);
      }
    });
  }
}

export const authService = new AuthService();