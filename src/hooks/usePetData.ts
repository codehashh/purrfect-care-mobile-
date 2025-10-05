import { useState, useEffect } from 'react';
import { Pet, Compliment, Achievement, PhotoChallenge } from '../types';

// Simple localStorage service without authentication
const simpleStorage = {
  getPets: (): Pet[] => {
    try {
      const data = localStorage.getItem('petbond_pets');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  
  addPet: (pet: Pet) => {
    const pets = simpleStorage.getPets();
    pets.push(pet);
    localStorage.setItem('petbond_pets', JSON.stringify(pets));
  },
  
  getAchievements: (): Achievement[] => {
    try {
      const data = localStorage.getItem('petbond_achievements');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  
  addAchievement: (achievement: Achievement) => {
    const achievements = simpleStorage.getAchievements();
    achievements.push(achievement);
    localStorage.setItem('petbond_achievements', JSON.stringify(achievements));
  },
  
  deleteAchievement: (achievementId: string) => {
    const achievements = simpleStorage.getAchievements().filter(a => a.id !== achievementId);
    localStorage.setItem('petbond_achievements', JSON.stringify(achievements));
  },
  
  getPhotoChallenges: (): PhotoChallenge[] => {
    try {
      const data = localStorage.getItem('petbond_photos');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  
  addPhotoChallenge: (photo: PhotoChallenge) => {
    const photos = simpleStorage.getPhotoChallenges();
    photos.push(photo);
    localStorage.setItem('petbond_photos', JSON.stringify(photos));
  },
  
  deletePhotoChallenge: (photoId: string) => {
    const photos = simpleStorage.getPhotoChallenges().filter(p => p.id !== photoId);
    localStorage.setItem('petbond_photos', JSON.stringify(photos));
  },
  
  likePhoto: (photoId: string) => {
    const photos = simpleStorage.getPhotoChallenges();
    const photo = photos.find(p => p.id === photoId);
    if (photo) {
      photo.likes = (photo.likes || 0) + 1;
      localStorage.setItem('petbond_photos', JSON.stringify(photos));
    }
  },
  
  getCompliments: (): Compliment[] => {
    try {
      const data = localStorage.getItem('petbond_compliments');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  
  getTodaysCompliment: (): string | null => {
    const today = new Date().toDateString();
    const lastCompliment = localStorage.getItem('petbond_lastComplimentDate');
    
    if (lastCompliment !== today) {
      localStorage.removeItem('petbond_todaysCompliment');
      return null;
    }
    
    return localStorage.getItem('petbond_todaysCompliment');
  },
  
  setTodaysCompliment: (compliment: string) => {
    const today = new Date().toDateString();
    localStorage.setItem('petbond_todaysCompliment', compliment);
    localStorage.setItem('petbond_lastComplimentDate', today);
  },
  
  setJoinDate: () => {
    if (!localStorage.getItem('petbond_joinDate')) {
      localStorage.setItem('petbond_joinDate', new Date().toISOString());
    }
  }
};

export const usePetData = () => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [compliments, setCompliments] = useState<Compliment[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [photoChallenges, setPhotoChallenges] = useState<PhotoChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
    simpleStorage.setJoinDate();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate loading delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setPets(simpleStorage.getPets());
      setCompliments(simpleStorage.getCompliments());
      setAchievements(simpleStorage.getAchievements());
      setPhotoChallenges(simpleStorage.getPhotoChallenges());
    } catch (err) {
      setError('Failed to load pet data. Please try again.');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const addPet = async (pet: Pet) => {
    try {
      // Validate pet data
      if (!pet.name.trim()) {
        throw new Error('Pet name is required');
      }
      if (!pet.type) {
        throw new Error('Pet type is required');
      }
      
      simpleStorage.addPet(pet);
      setPets(prev => [...prev, pet]);
      
      // Show success notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      notification.textContent = `Welcome ${pet.name}! 🎉`;
      document.body.appendChild(notification);
      setTimeout(() => document.body.removeChild(notification), 3000);
      
      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add pet. Please try again.';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updatePet = async (petId: string, updates: Partial<Pet>) => {
    try {
      const pets = simpleStorage.getPets();
      const updatedPets = pets.map(p => p.id === petId ? { ...p, ...updates } : p);
      localStorage.setItem('petbond_pets', JSON.stringify(updatedPets));
      setPets(prev => prev.map(p => p.id === petId ? { ...p, ...updates } : p));
      return { success: true };
    } catch (err) {
      setError('Failed to update pet. Please try again.');
      return { success: false, error: 'Failed to update pet' };
    }
  };

  const deletePet = async (petId: string) => {
    try {
      const pets = simpleStorage.getPets().filter(p => p.id !== petId);
      localStorage.setItem('petbond_pets', JSON.stringify(pets));
      
      // Clean up related data
      const achievements = simpleStorage.getAchievements().filter(a => a.petId !== petId);
      localStorage.setItem('petbond_achievements', JSON.stringify(achievements));
      
      const photos = simpleStorage.getPhotoChallenges().filter(p => p.petId !== petId);
      localStorage.setItem('petbond_photos', JSON.stringify(photos));
      
      setPets(prev => prev.filter(p => p.id !== petId));
      setCompliments(prev => prev.filter(c => c.petId !== petId));
      setAchievements(prev => prev.filter(a => a.petId !== petId));
      setPhotoChallenges(prev => prev.filter(p => p.petId !== petId));
      return { success: true };
    } catch (err) {
      setError('Failed to delete pet. Please try again.');
      return { success: false, error: 'Failed to delete pet' };
    }
  };

  const addCompliment = async (compliment: Compliment) => {
    try {
      const compliments = simpleStorage.getCompliments();
      compliments.push(compliment);
      localStorage.setItem('petbond_compliments', JSON.stringify(compliments));
      setCompliments(prev => [...prev, compliment]);
      return { success: true };
    } catch (err) {
      setError('Failed to add compliment. Please try again.');
      return { success: false, error: 'Failed to add compliment' };
    }
  };

  const addAchievement = async (achievement: Achievement) => {
    try {
      simpleStorage.addAchievement(achievement);
      setAchievements(prev => [...prev, achievement]);
      return { success: true };
    } catch (err) {
      setError('Failed to add achievement. Please try again.');
      return { success: false, error: 'Failed to add achievement' };
    }
  };

  const deleteAchievement = async (achievementId: string) => {
    try {
      simpleStorage.deleteAchievement(achievementId);
      setAchievements(prev => prev.filter(a => a.id !== achievementId));
      return { success: true };
    } catch (err) {
      setError('Failed to delete achievement. Please try again.');
      return { success: false, error: 'Failed to delete achievement' };
    }
  };

  const addPhotoChallenge = async (photo: PhotoChallenge) => {
    try {
      simpleStorage.addPhotoChallenge(photo);
      setPhotoChallenges(prev => [...prev, photo]);
      return { success: true };
    } catch (err) {
      setError('Failed to add photo. Please try again.');
      return { success: false, error: 'Failed to add photo' };
    }
  };

  const deletePhotoChallenge = async (photoId: string) => {
    try {
      simpleStorage.deletePhotoChallenge(photoId);
      setPhotoChallenges(prev => prev.filter(p => p.id !== photoId));
      return { success: true };
    } catch (err) {
      setError('Failed to delete photo. Please try again.');
      return { success: false, error: 'Failed to delete photo' };
    }
  };

  const likePhoto = async (photoId: string) => {
    try {
      simpleStorage.likePhoto(photoId);
      setPhotoChallenges(prev => 
        prev.map(p => p.id === photoId ? { ...p, likes: (p.likes || 0) + 1 } : p)
      );
      return { success: true };
    } catch (err) {
      setError('Failed to like photo. Please try again.');
      return { success: false, error: 'Failed to like photo' };
    }
  };

  const clearError = () => setError(null);

  const clearAllData = () => {
    localStorage.removeItem('petbond_pets');
    localStorage.removeItem('petbond_achievements');
    localStorage.removeItem('petbond_photos');
    localStorage.removeItem('petbond_compliments');
    localStorage.removeItem('petbond_joinDate');
    localStorage.removeItem('petbond_todaysCompliment');
    localStorage.removeItem('petbond_lastComplimentDate');
    
    // Clear all pet-specific data
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('completed_activities_') || 
          key.startsWith('bookmarked_tips_') || 
          key.startsWith('completed_tips_') ||
          key.startsWith('chat_history_')) {
        localStorage.removeItem(key);
      }
    });
    
    // Reset state
    setPets([]);
    setCompliments([]);
    setAchievements([]);
    setPhotoChallenges([]);
  };

  return {
    pets,
    compliments,
    achievements,
    photoChallenges,
    loading,
    error,
    addPet,
    updatePet,
    deletePet,
    addCompliment,
    addAchievement,
    deleteAchievement,
    addPhotoChallenge,
    deletePhotoChallenge,
    likePhoto,
    refreshData: loadData,
    clearError,
    clearAllData
  };
};