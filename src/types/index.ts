export interface Pet {
  id: string;
  name: string;
  type: string;
  breed?: string;
  age?: number;
  photo?: string;
  personality?: string;
  favoriteActivity?: string;
  weight?: number;
  gender?: 'male' | 'female';
  hasAllergies?: boolean;
  allergies?: string[];
}

export interface Compliment {
  id: string;
  text: string;
  petId: string;
  createdAt: string;
  category: 'cute' | 'funny' | 'loving' | 'proud' | 'playful';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  petId: string;
  dateAchieved: string;
  category: 'training' | 'health' | 'social' | 'fun' | 'milestone';
  icon: string;
}

export interface PhotoChallenge {
  id: string;
  imageUrl: string;
  caption: string;
  petId: string;
  challengeType: string;
  uploadDate: string;
  likes: number;
}

export interface HealthTip {
  id: string;
  title: string;
  description: string;
  category: 'nutrition' | 'exercise' | 'grooming' | 'medical' | 'mental';
  breedSpecific: boolean;
  urgency: 'low' | 'medium' | 'high';
}

export interface BondingActivity {
  id: string;
  title: string;
  description: string;
  duration: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'training' | 'play' | 'relaxation' | 'exercise' | 'mental';
  breedSpecific: boolean;
}

export interface HealthScan {
  id: string;
  petId: string;
  type: 'stool' | 'vomit' | 'skin' | 'wound' | 'eye' | 'ear' | 'food' | 'behavior';
  imageUrl?: string;
  description: string;
  aiAnalysis?: string;
  severity: 'normal' | 'mild' | 'moderate' | 'severe';
  recommendations: string[];
  timestamp: string;
  vetRecommended: boolean;
}

export interface VetAppointment {
  id: string;
  petId: string;
  vetName: string;
  vetClinic: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  reminders: boolean;
}

export interface VaccinationRecord {
  id: string;
  petId: string;
  vaccineName: string;
  dateGiven: string;
  nextDueDate: string;
  veterinarian: string;
  batchNumber?: string;
  notes?: string;
  completed: boolean;
}

export interface SymptomEntry {
  id: string;
  petId: string;
  symptoms: string[];
  severity: number; // 1-10 scale
  description: string;
  timestamp: string;
  photos?: string[];
  temperature?: number;
  appetite: 'normal' | 'decreased' | 'increased' | 'none';
  energy: 'normal' | 'low' | 'high' | 'lethargic';
  behavior: string;
}

export interface Prescription {
  id: string;
  petId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string;
  veterinarian: string;
  instructions: string;
  reminders: boolean;
  completed: boolean;
}

export interface DailyCheckIn {
  id: string;
  petId: string;
  date: string;
  mood: 'happy' | 'normal' | 'sad' | 'anxious' | 'playful' | 'tired';
  appetite: number; // 1-5 scale
  energy: number; // 1-5 scale
  bathroom: 'normal' | 'constipated' | 'diarrhea' | 'frequent';
  notes: string;
  photos?: string[];
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  petId?: string;
  petName?: string;
  title: string;
  content: string;
  category: 'question' | 'story' | 'advice' | 'emergency' | 'celebration';
  tags: string[];
  images?: string[];
  likes: number;
  comments: number;
  timestamp: string;
  isAnonymous: boolean;
}

export interface HealthBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'health' | 'care' | 'community' | 'milestone';
  requirements: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earnedDate?: string;
}

export interface HealthStreak {
  id: string;
  petId: string;
  type: 'daily-checkin' | 'medication' | 'exercise' | 'grooming';
  currentStreak: number;
  longestStreak: number;
  lastActivity: string;
  isActive: boolean;
}

export interface VirtualAvatar {
  id: string;
  petId: string;
  avatarData: {
    body: string;
    fur: string;
    eyes: string;
    accessories: string[];
    mood: string;
    healthStatus: string;
  };
  customizations: string[];
  lastUpdated: string;
}

export interface PetTypeConfig {
  emoji: string;
  color: string;
  bgGradient: string;
  compliments: string[];
  achievements: string[];
  activities: string[];
  sounds: string[];
  healthTips: HealthTip[];
  bondingActivities: BondingActivity[];
}

export interface BreedConfig {
  name: string;
  characteristics: string[];
  healthConcerns: string[];
  exerciseNeeds: 'low' | 'medium' | 'high';
  groomingNeeds: 'low' | 'medium' | 'high';
  trainability: 'easy' | 'medium' | 'challenging';
  size: 'small' | 'medium' | 'large' | 'giant';
  lifespan: string;
  temperament: string[];
  specialCare: string[];
  bondingTips: string[];
}