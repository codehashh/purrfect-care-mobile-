import { Pet, Compliment, Achievement, PhotoChallenge } from '../types';
import { authService } from './authService';

class StorageService {
  private getUserPrefix(): string {
    const user = authService.getCurrentUser();
    return user ? `petbond_${user.id}_` : 'petbond_guest_';
  }

  private getFromStorage<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(this.getUserPrefix() + key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading ${key} from storage:`, error);
      return [];
    }
  }

  private saveToStorage<T>(key: string, data: T[]): void {
    try {
      localStorage.setItem(this.getUserPrefix() + key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving ${key} to storage:`, error);
    }
  }

  // Pet methods
  getPets(): Pet[] {
    return this.getFromStorage<Pet>('pets');
  }

  addPet(pet: Pet): void {
    const pets = this.getPets();
    pets.push(pet);
    this.saveToStorage('pets', pets);
  }

  updatePet(petId: string, updates: Partial<Pet>): void {
    const pets = this.getPets();
    const index = pets.findIndex(p => p.id === petId);
    if (index !== -1) {
      pets[index] = { ...pets[index], ...updates };
      this.saveToStorage('pets', pets);
    }
  }

  deletePet(petId: string): void {
    const pets = this.getPets().filter(p => p.id !== petId);
    this.saveToStorage('pets', pets);
    
    // Clean up related data
    const compliments = this.getCompliments().filter(c => c.petId !== petId);
    this.saveToStorage('compliments', compliments);
    
    const achievements = this.getAchievements().filter(a => a.petId !== petId);
    this.saveToStorage('achievements', achievements);
    
    const photos = this.getPhotoChallenges().filter(p => p.petId !== petId);
    this.saveToStorage('photos', photos);
  }

  // Compliment methods
  getCompliments(): Compliment[] {
    return this.getFromStorage<Compliment>('compliments');
  }

  addCompliment(compliment: Compliment): void {
    const compliments = this.getCompliments();
    compliments.push(compliment);
    this.saveToStorage('compliments', compliments);
  }

  getComplimentsByPet(petId: string): Compliment[] {
    return this.getCompliments().filter(c => c.petId === petId);
  }

  // Achievement methods
  getAchievements(): Achievement[] {
    return this.getFromStorage<Achievement>('achievements');
  }

  addAchievement(achievement: Achievement): void {
    const achievements = this.getAchievements();
    achievements.push(achievement);
    this.saveToStorage('achievements', achievements);
  }

  getAchievementsByPet(petId: string): Achievement[] {
    return this.getAchievements().filter(a => a.petId === petId);
  }

  deleteAchievement(achievementId: string): void {
    const achievements = this.getAchievements().filter(a => a.id !== achievementId);
    this.saveToStorage('achievements', achievements);
  }

  // Photo challenge methods
  getPhotoChallenges(): PhotoChallenge[] {
    return this.getFromStorage<PhotoChallenge>('photos');
  }

  addPhotoChallenge(photo: PhotoChallenge): void {
    const photos = this.getPhotoChallenges();
    photos.push(photo);
    this.saveToStorage('photos', photos);
  }

  getPhotoChallengesByPet(petId: string): PhotoChallenge[] {
    return this.getPhotoChallenges().filter(p => p.petId === petId);
  }

  deletePhotoChallenge(photoId: string): void {
    const photos = this.getPhotoChallenges().filter(p => p.id !== photoId);
    this.saveToStorage('photos', photos);
  }

  likePhoto(photoId: string): void {
    const photos = this.getPhotoChallenges();
    const photo = photos.find(p => p.id === photoId);
    if (photo) {
      photo.likes = (photo.likes || 0) + 1;
      this.saveToStorage('photos', photos);
    }
  }

  // Daily tracking
  getTodaysCompliment(): string | null {
    const today = new Date().toDateString();
    const lastCompliment = localStorage.getItem(this.getUserPrefix() + 'lastComplimentDate');
    
    if (lastCompliment !== today) {
      localStorage.removeItem(this.getUserPrefix() + 'todaysCompliment');
      return null;
    }
    
    return localStorage.getItem(this.getUserPrefix() + 'todaysCompliment');
  }

  setTodaysCompliment(compliment: string): void {
    const today = new Date().toDateString();
    localStorage.setItem(this.getUserPrefix() + 'todaysCompliment', compliment);
    localStorage.setItem(this.getUserPrefix() + 'lastComplimentDate', today);
  }

  // Statistics
  getStats() {
    const pets = this.getPets();
    const achievements = this.getAchievements();
    const photos = this.getPhotoChallenges();
    const compliments = this.getCompliments();

    return {
      totalPets: pets.length,
      totalAchievements: achievements.length,
      totalPhotos: photos.length,
      totalCompliments: compliments.length,
      joinDate: localStorage.getItem(this.getUserPrefix() + 'joinDate') || new Date().toISOString()
    };
  }

  setJoinDate(): void {
    const joinDateKey = this.getUserPrefix() + 'joinDate';
    if (!localStorage.getItem(joinDateKey)) {
      localStorage.setItem(joinDateKey, new Date().toISOString());
    }
  }
}

export const storageService = new StorageService();