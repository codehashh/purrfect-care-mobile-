import { supabase } from './supabaseClient';
import { Pet, Achievement, PhotoChallenge, Compliment } from '../types';

export class DatabaseService {
  // Profile methods
  async getProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data;
  }

  async updateProfile(updates: { name?: string; avatar_url?: string }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Pet methods
  async getPets(): Promise<Pet[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('pets')
      .select('*')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return data.map(pet => ({
      id: pet.id,
      name: pet.name,
      type: pet.type,
      breed: pet.breed || undefined,
      age: pet.age || undefined,
      weight: pet.weight || undefined,
      gender: pet.gender as 'male' | 'female' | undefined,
      personality: pet.personality || undefined,
      favoriteActivity: pet.favorite_activity || undefined,
      photo: pet.photo_url || undefined
    }));
  }

  async addPet(pet: Omit<Pet, 'id'>): Promise<Pet> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('pets')
      .insert({
        owner_id: user.id,
        name: pet.name,
        type: pet.type,
        breed: pet.breed || null,
        age: pet.age || null,
        weight: pet.weight || null,
        gender: pet.gender || null,
        personality: pet.personality || null,
        favorite_activity: pet.favoriteActivity || null,
        photo_url: pet.photo || null
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      id: data.id,
      name: data.name,
      type: data.type,
      breed: data.breed || undefined,
      age: data.age || undefined,
      weight: data.weight || undefined,
      gender: data.gender as 'male' | 'female' | undefined,
      personality: data.personality || undefined,
      favoriteActivity: data.favorite_activity || undefined,
      photo: data.photo_url || undefined
    };
  }

  async updatePet(petId: string, updates: Partial<Pet>): Promise<Pet> {
    const { data, error } = await supabase
      .from('pets')
      .update({
        name: updates.name,
        type: updates.type,
        breed: updates.breed || null,
        age: updates.age || null,
        weight: updates.weight || null,
        gender: updates.gender || null,
        personality: updates.personality || null,
        favorite_activity: updates.favoriteActivity || null,
        photo_url: updates.photo || null
      })
      .eq('id', petId)
      .select()
      .single();

    if (error) throw error;
    
    return {
      id: data.id,
      name: data.name,
      type: data.type,
      breed: data.breed || undefined,
      age: data.age || undefined,
      weight: data.weight || undefined,
      gender: data.gender as 'male' | 'female' | undefined,
      personality: data.personality || undefined,
      favoriteActivity: data.favorite_activity || undefined,
      photo: data.photo_url || undefined
    };
  }

  async deletePet(petId: string): Promise<void> {
    const { error } = await supabase
      .from('pets')
      .delete()
      .eq('id', petId);

    if (error) throw error;
  }

  // Achievement methods
  async getAchievements(): Promise<Achievement[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('achievements')
      .select(`
        *,
        pets!inner(owner_id)
      `)
      .eq('pets.owner_id', user.id)
      .order('date_achieved', { ascending: false });

    if (error) throw error;
    
    return data.map(achievement => ({
      id: achievement.id,
      title: achievement.title,
      description: achievement.description || '',
      petId: achievement.pet_id,
      dateAchieved: achievement.date_achieved,
      category: achievement.category as Achievement['category'],
      icon: achievement.icon
    }));
  }

  async addAchievement(achievement: Omit<Achievement, 'id'>): Promise<Achievement> {
    const { data, error } = await supabase
      .from('achievements')
      .insert({
        pet_id: achievement.petId,
        title: achievement.title,
        description: achievement.description || null,
        category: achievement.category,
        icon: achievement.icon,
        date_achieved: achievement.dateAchieved
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      id: data.id,
      title: data.title,
      description: data.description || '',
      petId: data.pet_id,
      dateAchieved: data.date_achieved,
      category: data.category as Achievement['category'],
      icon: data.icon
    };
  }

  async deleteAchievement(achievementId: string): Promise<void> {
    const { error } = await supabase
      .from('achievements')
      .delete()
      .eq('id', achievementId);

    if (error) throw error;
  }

  // Photo challenge methods
  async getPhotoChallenges(): Promise<PhotoChallenge[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('photo_challenges')
      .select(`
        *,
        pets!inner(owner_id)
      `)
      .eq('pets.owner_id', user.id)
      .order('upload_date', { ascending: false });

    if (error) throw error;
    
    return data.map(photo => ({
      id: photo.id,
      imageUrl: photo.image_url,
      caption: photo.caption || '',
      petId: photo.pet_id,
      challengeType: photo.challenge_type,
      uploadDate: photo.upload_date,
      likes: photo.likes
    }));
  }

  async addPhotoChallenge(photo: Omit<PhotoChallenge, 'id'>): Promise<PhotoChallenge> {
    const { data, error } = await supabase
      .from('photo_challenges')
      .insert({
        pet_id: photo.petId,
        image_url: photo.imageUrl,
        caption: photo.caption || null,
        challenge_type: photo.challengeType,
        upload_date: photo.uploadDate,
        likes: photo.likes || 0
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      id: data.id,
      imageUrl: data.image_url,
      caption: data.caption || '',
      petId: data.pet_id,
      challengeType: data.challenge_type,
      uploadDate: data.upload_date,
      likes: data.likes
    };
  }

  async deletePhotoChallenge(photoId: string): Promise<void> {
    const { error } = await supabase
      .from('photo_challenges')
      .delete()
      .eq('id', photoId);

    if (error) throw error;
  }

  async likePhoto(photoId: string): Promise<void> {
    const { error } = await supabase
      .from('photo_challenges')
      .update({ likes: supabase.sql`likes + 1` })
      .eq('id', photoId);

    if (error) throw error;
  }

  // Compliment methods
  async getCompliments(): Promise<Compliment[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('compliments')
      .select(`
        *,
        pets!inner(owner_id)
      `)
      .eq('pets.owner_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return data.map(compliment => ({
      id: compliment.id,
      text: compliment.text,
      petId: compliment.pet_id,
      createdAt: compliment.created_at,
      category: compliment.category as Compliment['category']
    }));
  }

  async addCompliment(compliment: Omit<Compliment, 'id'>): Promise<Compliment> {
    const { data, error } = await supabase
      .from('compliments')
      .insert({
        pet_id: compliment.petId,
        text: compliment.text,
        category: compliment.category,
        date_given: compliment.createdAt.split('T')[0] // Extract date part
      })
      .select()
      .single();

    if (error) throw error;
    
    return {
      id: data.id,
      text: data.text,
      petId: data.pet_id,
      createdAt: data.created_at,
      category: data.category as Compliment['category']
    };
  }

  // Chat session methods
  async getChatSessions(petId?: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    let query = supabase
      .from('chat_sessions')
      .select(`
        *,
        pets!inner(owner_id),
        chat_messages(*)
      `)
      .eq('pets.owner_id', user.id)
      .order('last_activity', { ascending: false });

    if (petId) {
      query = query.eq('pet_id', petId);
    }

    const { data, error } = await query;
    if (error) throw error;
    
    return data.map(session => ({
      id: session.id,
      petId: session.pet_id,
      title: session.title,
      messages: session.chat_messages.map((msg: any) => ({
        id: msg.id,
        type: msg.message_type,
        content: msg.content,
        timestamp: msg.timestamp
      })),
      createdAt: session.created_at,
      lastActivity: session.last_activity
    }));
  }

  async createChatSession(petId: string, title?: string) {
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({
        pet_id: petId,
        title: title || null
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async addChatMessage(sessionId: string, messageType: 'user' | 'bot', content: string) {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        session_id: sessionId,
        message_type: messageType,
        content: content
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteChatSession(sessionId: string): Promise<void> {
    const { error } = await supabase
      .from('chat_sessions')
      .delete()
      .eq('id', sessionId);

    if (error) throw error;
  }

  // User preferences methods
  async getUserPreferences() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error) throw error;
    return data;
  }

  async updateUserPreferences(preferences: any) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('user_preferences')
      .update(preferences)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export const databaseService = new DatabaseService();