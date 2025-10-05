import { PetTypeConfig, HealthTip, BondingActivity } from '../types';
import { dogBreeds, catBreeds } from './breeds';

const generateBreedSpecificCompliments = (breedName: string, petType: 'Dog' | 'Cat'): string[] => {
  const breedConfig = petType === 'Dog' ? dogBreeds[breedName] : catBreeds[breedName];
  if (!breedConfig) return [];

  const baseCompliments = [
    `Your ${breedName}'s ${breedConfig.temperament[0].toLowerCase()} nature makes every day brighter! ✨`,
    `The way your ${breedName} shows their ${breedConfig.temperament[1]?.toLowerCase() || 'loving'} personality is absolutely precious! 💕`,
    `Your ${breedName}'s ${breedConfig.characteristics[0].toLowerCase()} spirit brings so much joy to your life! 🌟`,
    `That adorable ${breedName} charm never fails to melt hearts! 😍`,
    `Your ${breedName}'s ${breedConfig.characteristics[1]?.toLowerCase() || 'wonderful'} nature is truly special! 🎉`
  ];

  return baseCompliments;
};

const generateBreedSpecificHealthTips = (breedName: string, petType: 'Dog' | 'Cat'): HealthTip[] => {
  const breedConfig = petType === 'Dog' ? dogBreeds[breedName] : catBreeds[breedName];
  if (!breedConfig) return [];

  const tips: HealthTip[] = [];

  // Exercise-based tips
  if (breedConfig.exerciseNeeds === 'high') {
    tips.push({
      id: `${breedName}-exercise-1`,
      title: `High Energy ${breedName} Exercise`,
      description: `${breedName}s need plenty of daily exercise. Aim for at least 60-90 minutes of activity to keep them healthy and happy.`,
      category: 'exercise',
      breedSpecific: true,
      urgency: 'medium'
    });
  } else if (breedConfig.exerciseNeeds === 'low') {
    tips.push({
      id: `${breedName}-exercise-2`,
      title: `Gentle Exercise for ${breedName}`,
      description: `${breedName}s prefer gentle, short activities. Avoid overexertion and focus on mental stimulation instead.`,
      category: 'exercise',
      breedSpecific: true,
      urgency: 'low'
    });
  }

  // Grooming tips
  if (breedConfig.groomingNeeds === 'high') {
    tips.push({
      id: `${breedName}-grooming-1`,
      title: `${breedName} Grooming Essentials`,
      description: `Daily brushing is essential for ${breedName}s to prevent matting and maintain their beautiful coat.`,
      category: 'grooming',
      breedSpecific: true,
      urgency: 'medium'
    });
  }

  // Health concern tips
  breedConfig.healthConcerns.slice(0, 2).forEach((concern, index) => {
    tips.push({
      id: `${breedName}-health-${index}`,
      title: `${breedName} Health: ${concern}`,
      description: `${breedName}s are prone to ${concern.toLowerCase()}. Regular vet checkups and preventive care are important.`,
      category: 'medical',
      breedSpecific: true,
      urgency: 'high'
    });
  });

  return tips;
};

const generateBreedSpecificActivities = (breedName: string, petType: 'Dog' | 'Cat'): BondingActivity[] => {
  const breedConfig = petType === 'Dog' ? dogBreeds[breedName] : catBreeds[breedName];
  if (!breedConfig) return [];

  const activities: BondingActivity[] = [];

  // Add breed-specific bonding tips as activities
  breedConfig.bondingTips.forEach((tip, index) => {
    activities.push({
      id: `${breedName}-bonding-${index}`,
      title: `${breedName} Bonding: ${tip}`,
      description: `This activity is specially designed for ${breedName}s based on their ${breedConfig.temperament.join(', ').toLowerCase()} nature.`,
      duration: '15-30 minutes',
      difficulty: breedConfig.trainability === 'easy' ? 'easy' : 'medium',
      category: 'play',
      breedSpecific: true
    });
  });

  // Add exercise-specific activities
  if (breedConfig.exerciseNeeds === 'high') {
    activities.push({
      id: `${breedName}-exercise-activity`,
      title: `High-Energy ${breedName} Workout`,
      description: `Engage your ${breedName} in vigorous play that matches their high energy needs and strengthens your bond.`,
      duration: '45-60 minutes',
      difficulty: 'medium',
      category: 'exercise',
      breedSpecific: true
    });
  }

  return activities;
};

export const petTypeConfigs: Record<string, PetTypeConfig> = {
  Dog: {
    emoji: '🐕',
    color: 'text-amber-600',
    bgGradient: 'from-amber-400 to-orange-500',
    compliments: [
      "Your loyal pup's tail wags are pure happiness in motion! 🐕✨",
      "That adorable head tilt when they listen to you melts hearts! 💕",
      "Your dog's unconditional love is the most beautiful gift! 🎁",
      "Those puppy eyes could convince anyone of anything! 👀",
      "Your furry friend's excitement when you come home is priceless! 🏠"
    ],
    achievements: [
      'Mastered Sit Command', 'First Successful Walk', 'Learned to Shake Hands',
      'House Training Complete', 'Made a New Dog Friend', 'Learned to Stay'
    ],
    activities: ['Walk in the park', 'Fetch session', 'Training time', 'Belly rubs', 'Car ride'],
    sounds: ['Woof!', 'Arf arf!', 'Ruff!', '*happy panting*', '*tail wagging*'],
    healthTips: [
      {
        id: 'dog-general-1',
        title: 'Daily Exercise Routine',
        description: 'Dogs need regular exercise to maintain physical and mental health. Aim for at least 30 minutes daily.',
        category: 'exercise',
        breedSpecific: false,
        urgency: 'medium'
      }
    ],
    bondingActivities: [
      {
        id: 'dog-bonding-1',
        title: 'Training Session',
        description: 'Spend quality time teaching new commands and reinforcing good behavior.',
        duration: '15-20 minutes',
        difficulty: 'easy',
        category: 'training',
        breedSpecific: false
      }
    ]
  },
  Cat: {
    emoji: '🐱',
    color: 'text-purple-600',
    bgGradient: 'from-purple-400 to-pink-500',
    compliments: [
      "Your cat's graceful movements are pure poetry in motion! 🐱✨",
      "That adorable purr is the most soothing sound in the world! 😌",
      "Your feline friend's independence makes their affection extra special! 💜",
      "Those mesmerizing eyes hold ancient wisdom and love! 👁️",
      "Your cat's gentle head bumps are the sweetest form of love! 🥰"
    ],
    achievements: [
      'Used Litter Box Successfully', 'First Purr Session', 'Mastered the Cat Tree',
      'Caught First Toy Mouse', 'Learned to Come When Called', 'First Grooming Session'
    ],
    activities: ['Laser pointer play', 'Catnip time', 'Window watching', 'Grooming session', 'Cozy nap'],
    sounds: ['Meow!', 'Purr purr', 'Mrow!', '*gentle purring*', '*soft meow*'],
    healthTips: [
      {
        id: 'cat-general-1',
        title: 'Litter Box Maintenance',
        description: 'Keep the litter box clean and in a quiet location. Cats prefer privacy for their bathroom needs.',
        category: 'medical',
        breedSpecific: false,
        urgency: 'medium'
      }
    ],
    bondingActivities: [
      {
        id: 'cat-bonding-1',
        title: 'Interactive Play Session',
        description: 'Use feather toys or laser pointers to engage your cat\'s hunting instincts.',
        duration: '10-15 minutes',
        difficulty: 'easy',
        category: 'play',
        breedSpecific: false
      }
    ]
  },
  Bird: {
    emoji: '🦜',
    color: 'text-green-600',
    bgGradient: 'from-green-400 to-blue-500',
    compliments: [
      "Your feathered friend's beautiful songs brighten every morning! 🎵",
      "Those vibrant feathers are nature's most stunning artwork! 🌈",
      "Your bird's intelligence and curiosity are absolutely amazing! 🧠"
    ],
    achievements: ['First Word Spoken', 'Learned to Step Up', 'Mastered Perch Training'],
    activities: ['Song practice', 'Flight time', 'Treat training', 'Mirror play', 'Perch hopping'],
    sounds: ['Tweet tweet!', 'Chirp chirp!', 'Squawk!', '*beautiful singing*', '*happy chirping*'],
    healthTips: [],
    bondingActivities: []
  },
  Fish: {
    emoji: '🐠',
    color: 'text-blue-600',
    bgGradient: 'from-blue-400 to-cyan-500',
    compliments: [
      "Your fish's graceful swimming is like watching underwater ballet! 🩰",
      "Those shimmering scales catch the light so beautifully! ✨"
    ],
    achievements: ['First Day in New Tank', 'Learned Feeding Schedule', 'Explored All Tank Areas'],
    activities: ['Feeding time', 'Tank exploration', 'Bubble watching', 'Plant interaction', 'Light play'],
    sounds: ['*gentle bubbling*', '*water ripples*', '*peaceful swimming*'],
    healthTips: [],
    bondingActivities: []
  },
  Rabbit: {
    emoji: '🐰',
    color: 'text-pink-600',
    bgGradient: 'from-pink-400 to-rose-500',
    compliments: [
      "Your bunny's adorable nose twitches are the cutest thing ever! 👃",
      "Those soft, floppy ears are absolutely irresistible! 👂"
    ],
    achievements: ['First Successful Hop', 'Learned Litter Training', 'Mastered Hay Eating'],
    activities: ['Hopping around', 'Hay munching', 'Gentle petting', 'Exploration time', 'Quiet bonding'],
    sounds: ['*soft munching*', '*gentle hopping*', '*nose twitching*'],
    healthTips: [],
    bondingActivities: []
  },
  Hamster: {
    emoji: '🐹',
    color: 'text-yellow-600',
    bgGradient: 'from-yellow-400 to-orange-500',
    compliments: [
      "Your hamster's tiny paws are the most adorable thing ever! 🐾",
      "Those chubby cheeks storing food are absolutely precious! 😊"
    ],
    achievements: ['First Wheel Session', 'Mastered Cheek Stuffing', 'Built First Nest'],
    activities: ['Wheel running', 'Cheek stuffing', 'Nest building', 'Tube exploring', 'Treat hunting'],
    sounds: ['*tiny squeaks*', '*wheel spinning*', '*paper rustling*'],
    healthTips: [],
    bondingActivities: []
  }
};

export const getRandomCompliment = (petType: string, breed?: string): string => {
  const config = petTypeConfigs[petType];
  if (!config) return "Your pet brings so much joy to your life! 💕";
  
  let compliments = config.compliments;
  
  // Add breed-specific compliments if available
  if (breed && (petType === 'Dog' || petType === 'Cat')) {
    const breedCompliments = generateBreedSpecificCompliments(breed, petType as 'Dog' | 'Cat');
    compliments = [...compliments, ...breedCompliments];
  }
  
  return compliments[Math.floor(Math.random() * compliments.length)];
};

export const getRandomAchievement = (petType: string): string => {
  const config = petTypeConfigs[petType];
  if (!config) return "Special Milestone";
  
  const achievements = config.achievements;
  return achievements[Math.floor(Math.random() * achievements.length)];
};

export const getPetSound = (petType: string): string => {
  const config = petTypeConfigs[petType];
  if (!config) return "*happy pet sounds*";
  
  const sounds = config.sounds;
  return sounds[Math.floor(Math.random() * sounds.length)];
};

export const getBreedSpecificHealthTips = (petType: string, breed?: string): HealthTip[] => {
  if (!breed || (petType !== 'Dog' && petType !== 'Cat')) return [];
  return generateBreedSpecificHealthTips(breed, petType as 'Dog' | 'Cat');
};

export const getBreedSpecificActivities = (petType: string, breed?: string): BondingActivity[] => {
  if (!breed || (petType !== 'Dog' && petType !== 'Cat')) return [];
  return generateBreedSpecificActivities(breed, petType as 'Dog' | 'Cat');
};

export const getBreedInfo = (petType: string, breed: string) => {
  if (petType === 'Dog') return dogBreeds[breed];
  if (petType === 'Cat') return catBreeds[breed];
  return null;
};