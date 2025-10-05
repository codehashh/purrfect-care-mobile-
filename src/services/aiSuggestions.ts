import { Pet } from '../types';
import { getBreedInfo } from '../config/petTypes';

interface PersonalitySuggestion {
  trait: string;
  description: string;
  commonIn: string[];
}

interface ActivitySuggestion {
  activity: string;
  description: string;
  suitableFor: string[];
}

class AISuggestionsService {
  private personalityTraits: PersonalitySuggestion[] = [
    { trait: 'Playful & Energetic', description: 'Loves games, toys, and active play', commonIn: ['Golden Retriever', 'Labrador Retriever', 'Border Collie'] },
    { trait: 'Calm & Gentle', description: 'Peaceful, relaxed, and easygoing nature', commonIn: ['Bernese Mountain Dog', 'Great Dane', 'Persian'] },
    { trait: 'Curious & Intelligent', description: 'Always exploring and learning new things', commonIn: ['German Shepherd', 'Poodle', 'Siamese'] },
    { trait: 'Affectionate & Cuddly', description: 'Loves physical contact and being close', commonIn: ['Ragdoll', 'French Bulldog', 'Cavalier King Charles'] },
    { trait: 'Independent & Reserved', description: 'Self-reliant and selective with affection', commonIn: ['Russian Blue', 'Akita', 'Scottish Fold'] },
    { trait: 'Social & Outgoing', description: 'Enjoys meeting new people and animals', commonIn: ['Golden Retriever', 'Beagle', 'Maine Coon'] },
    { trait: 'Protective & Loyal', description: 'Devoted guardian with strong family bonds', commonIn: ['German Shepherd', 'Rottweiler', 'Doberman'] },
    { trait: 'Mischievous & Fun-loving', description: 'Enjoys pranks and entertaining antics', commonIn: ['Jack Russell Terrier', 'Bengal', 'Husky'] },
    { trait: 'Gentle & Patient', description: 'Tolerant and understanding, great with kids', commonIn: ['Golden Retriever', 'Newfoundland', 'Ragdoll'] },
    { trait: 'Alert & Watchful', description: 'Always aware of surroundings, good watchdog', commonIn: ['German Shepherd', 'Chihuahua', 'Siamese'] },
    { trait: 'Laid-back & Easygoing', description: 'Relaxed attitude, goes with the flow', commonIn: ['Bulldog', 'Basset Hound', 'British Shorthair'] },
    { trait: 'Adventurous & Bold', description: 'Loves exploring and trying new experiences', commonIn: ['Australian Shepherd', 'Bengal', 'Weimaraner'] }
  ];

  private favoriteActivities: ActivitySuggestion[] = [
    { activity: 'Playing fetch', description: 'Retrieving balls, frisbees, and toys', suitableFor: ['Dog'] },
    { activity: 'Going for walks', description: 'Exploring the neighborhood and getting exercise', suitableFor: ['Dog'] },
    { activity: 'Cuddling on the couch', description: 'Snuggling and relaxing together', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Chasing laser pointers', description: 'Hunting and pouncing on moving lights', suitableFor: ['Cat'] },
    { activity: 'Playing with feather toys', description: 'Stalking and catching feather wands', suitableFor: ['Cat'] },
    { activity: 'Sunbathing by the window', description: 'Lounging in warm, sunny spots', suitableFor: ['Cat'] },
    { activity: 'Swimming', description: 'Playing and exercising in water', suitableFor: ['Dog'] },
    { activity: 'Learning new tricks', description: 'Training sessions and mental challenges', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Exploring the backyard', description: 'Investigating outdoor spaces safely', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Playing tug-of-war', description: 'Interactive pulling games with ropes or toys', suitableFor: ['Dog'] },
    { activity: 'Hunting toy mice', description: 'Stalking and catching small prey toys', suitableFor: ['Cat'] },
    { activity: 'Getting belly rubs', description: 'Enjoying gentle tummy massages', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Climbing cat trees', description: 'Scaling and perching on tall structures', suitableFor: ['Cat'] },
    { activity: 'Playing hide and seek', description: 'Finding hidden treats or family members', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Grooming sessions', description: 'Enjoying brushing and pampering time', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Puzzle toy challenges', description: 'Solving food puzzles and brain games', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Car rides', description: 'Traveling and seeing new places', suitableFor: ['Dog'] },
    { activity: 'Meeting other pets', description: 'Socializing with furry friends', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Napping in cozy spots', description: 'Finding perfect sleeping locations', suitableFor: ['Dog', 'Cat'] },
    { activity: 'Playing with catnip', description: 'Enjoying the effects of catnip toys', suitableFor: ['Cat'] }
  ];

  private commonAllergies = {
    Dog: [
      'Chicken', 'Beef', 'Dairy', 'Wheat', 'Corn', 'Soy', 'Eggs',
      'Pollen', 'Dust mites', 'Mold', 'Grass', 'Flea saliva',
      'Certain shampoos', 'Cleaning products', 'Perfumes', 'Cigarette smoke'
    ],
    Cat: [
      'Chicken', 'Fish', 'Beef', 'Dairy', 'Wheat', 'Corn',
      'Pollen', 'Dust mites', 'Mold', 'Grass', 'Flea saliva',
      'Litter dust', 'Cleaning products', 'Perfumes', 'Cigarette smoke',
      'Certain fabrics', 'Plastic food bowls'
    ],
    Bird: [
      'Seed mixes', 'Peanuts', 'Sunflower seeds', 'Dust', 'Mold',
      'Cigarette smoke', 'Aerosols', 'Teflon fumes', 'Scented candles'
    ],
    Fish: [
      'Certain fish foods', 'Water additives', 'Tank decorations',
      'Chlorine', 'Heavy metals', 'Ammonia buildup'
    ],
    Rabbit: [
      'Timothy hay', 'Alfalfa', 'Pellets', 'Certain vegetables',
      'Dust', 'Mold', 'Cedar shavings', 'Pine shavings'
    ],
    Hamster: [
      'Certain bedding', 'Nuts', 'Citrus fruits', 'Dust',
      'Cedar shavings', 'Scented products', 'Plastic accessories'
    ]
  };

  getPersonalityOptions(petType: string, breed?: string): string[] {
    const breedInfo = breed ? getBreedInfo(petType, breed) : null;
    
    // Filter personality traits based on breed characteristics
    let relevantTraits = this.personalityTraits;
    
    if (breedInfo) {
      // Prioritize traits common in this breed
      relevantTraits = this.personalityTraits.filter(trait => 
        trait.commonIn.includes(breed!) || 
        breedInfo.temperament.some(temp => trait.trait.toLowerCase().includes(temp.toLowerCase()))
      );
      
      // Add remaining traits
      const remainingTraits = this.personalityTraits.filter(trait => !relevantTraits.includes(trait));
      relevantTraits = [...relevantTraits, ...remainingTraits];
    }
    
    return relevantTraits.slice(0, 12).map(trait => trait.trait);
  }

  getActivityOptions(petType: string, breed?: string): string[] {
    const breedInfo = breed ? getBreedInfo(petType, breed) : null;
    
    // Filter activities suitable for this pet type
    let suitableActivities = this.favoriteActivities.filter(activity => 
      activity.suitableFor.includes(petType)
    );
    
    if (breedInfo) {
      // Prioritize activities based on breed characteristics
      if (breedInfo.exerciseNeeds === 'high') {
        suitableActivities = suitableActivities.filter(activity => 
          !activity.activity.includes('napping') && !activity.activity.includes('cuddling')
        );
      } else if (breedInfo.exerciseNeeds === 'low') {
        suitableActivities = suitableActivities.filter(activity => 
          !activity.activity.includes('swimming') && !activity.activity.includes('running')
        );
      }
    }
    
    return suitableActivities.map(activity => activity.activity);
  }

  getAllergyOptions(petType: string): string[] {
    return this.commonAllergies[petType as keyof typeof this.commonAllergies] || [];
  }

  getPersonalityDescription(trait: string): string {
    const personalityInfo = this.personalityTraits.find(p => p.trait === trait);
    return personalityInfo?.description || '';
  }

  getActivityDescription(activity: string): string {
    const activityInfo = this.favoriteActivities.find(a => a.activity === activity);
    return activityInfo?.description || '';
  }

  generateBreedRecommendations(petType: string, breed?: string) {
    const breedInfo = breed ? getBreedInfo(petType, breed) : null;
    
    if (!breedInfo) return null;
    
    return {
      recommendedPersonalities: this.getPersonalityOptions(petType, breed).slice(0, 3),
      recommendedActivities: this.getActivityOptions(petType, breed).slice(0, 3),
      breedNotes: {
        temperament: breedInfo.temperament,
        exerciseNeeds: breedInfo.exerciseNeeds,
        specialCare: breedInfo.specialCare.slice(0, 2)
      }
    };
  }
}

export const aiSuggestions = new AISuggestionsService();