import { Pet, BondingActivity } from '../types';
import { getBreedInfo, petTypeConfigs } from '../config/petTypes';

interface ActivityPrompt {
  petType: string;
  breed?: string;
  age?: number;
  personality?: string;
  exerciseLevel: 'low' | 'medium' | 'high';
  category: BondingActivity['category'];
}

class AIActivityGenerator {
  private activityTemplates = {
    training: [
      {
        template: "Teach {petName} the '{command}' command using {method}. Start with {duration} sessions.",
        commands: ['shake hands', 'roll over', 'play dead', 'spin', 'bow', 'high five', 'touch', 'back up'],
        methods: ['positive reinforcement', 'clicker training', 'treat rewards', 'praise and treats']
      },
      {
        template: "Practice {skill} with {petName} using {technique}. Focus on {aspect} for better results.",
        skills: ['impulse control', 'focus training', 'recall training', 'leash manners', 'stay command'],
        techniques: ['gradual progression', 'short frequent sessions', 'distraction training', 'consistency'],
        aspects: ['patience', 'timing', 'clear signals', 'positive associations']
      }
    ],
    play: [
      {
        template: "Create a {gameType} game for {petName} using {materials}. This will help with {benefit}.",
        gameTypes: ['treasure hunt', 'puzzle challenge', 'interactive', 'sensory exploration', 'chase'],
        materials: ['household items', 'toys and treats', 'cardboard boxes', 'blankets and pillows'],
        benefits: ['mental stimulation', 'problem-solving skills', 'physical exercise', 'bonding']
      },
      {
        template: "Set up {activity} that matches {petName}'s {trait} personality. Use {approach} to keep them engaged.",
        activities: ['obstacle course', 'hide and seek', 'tug of war', 'fetch variations', 'brain games'],
        traits: ['energetic', 'calm', 'curious', 'playful', 'intelligent'],
        approaches: ['varied rewards', 'progressive difficulty', 'short bursts', 'gentle encouragement']
      }
    ],
    exercise: [
      {
        template: "Design a {intensity} exercise routine for {petName} including {activities}. Duration: {duration}.",
        intensities: ['low-impact', 'moderate', 'high-energy', 'gentle'],
        activities: ['walking, stretching', 'jogging, playing', 'running, agility', 'swimming, hiking'],
        durations: ['15-20 minutes', '30-45 minutes', '45-60 minutes', '20-30 minutes']
      }
    ],
    relaxation: [
      {
        template: "Create a {type} relaxation session for {petName}. Include {elements} in a {environment} setting.",
        types: ['massage', 'meditation', 'quiet bonding', 'grooming'],
        elements: ['gentle music, soft lighting', 'aromatherapy, comfortable bedding', 'slow movements, calm voice'],
        environments: ['peaceful', 'cozy', 'familiar', 'comfortable']
      }
    ],
    mental: [
      {
        template: "Challenge {petName}'s mind with {puzzleType} that involves {skill}. Use {motivation} as rewards.",
        puzzleTypes: ['food puzzles', 'scent work', 'problem-solving games', 'memory challenges'],
        skills: ['problem-solving', 'scent detection', 'memory recall', 'pattern recognition'],
        motivations: ['favorite treats', 'praise and affection', 'play time', 'special rewards']
      }
    ]
  };

  private breedSpecificModifiers = {
    'Golden Retriever': {
      focus: 'water activities, retrieving games, social interaction',
      avoid: 'overly repetitive tasks',
      enhance: 'swimming, fetch variations, group activities'
    },
    'German Shepherd': {
      focus: 'mental challenges, protection training, agility',
      avoid: 'boring repetition',
      enhance: 'complex commands, scent work, problem-solving'
    },
    'French Bulldog': {
      focus: 'gentle play, indoor activities, short sessions',
      avoid: 'intense exercise, hot weather activities',
      enhance: 'puzzle toys, gentle training, comfort activities'
    },
    'Border Collie': {
      focus: 'herding games, agility, complex training',
      avoid: 'simple tasks',
      enhance: 'advanced tricks, agility courses, mental marathons'
    },
    'Labrador Retriever': {
      focus: 'retrieving, swimming, food-motivated training',
      avoid: 'sedentary activities',
      enhance: 'water play, active games, treat-based learning'
    }
  };

  generateActivity(pet: Pet, category: BondingActivity['category']): BondingActivity {
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    const templates = this.activityTemplates[category] || this.activityTemplates.play;
    const template = templates[Math.floor(Math.random() * templates.length)];
    
    // Generate activity based on pet characteristics
    const activity = this.createActivityFromTemplate(pet, template, category, breedInfo);
    
    return {
      id: `ai_${category}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: activity.title,
      description: activity.description,
      duration: this.getDuration(category, breedInfo),
      difficulty: this.getDifficulty(category, breedInfo, pet),
      category,
      breedSpecific: !!pet.breed
    };
  }

  private createActivityFromTemplate(pet: Pet, template: any, category: string, breedInfo: any): { title: string; description: string } {
    const breedModifier = pet.breed ? this.breedSpecificModifiers[pet.breed as keyof typeof this.breedSpecificModifiers] : null;
    
    let title = '';
    let description = '';

    switch (category) {
      case 'training':
        const commands = template.commands || ['sit', 'stay', 'come'];
        const methods = template.methods || ['positive reinforcement', 'treat rewards'];
        const command = commands[Math.floor(Math.random() * commands.length)];
        const method = methods[Math.floor(Math.random() * methods.length)];
        title = `Teach "${command.charAt(0).toUpperCase() + command.slice(1)}" Command`;
        description = `Train ${pet.name} to ${command} using ${method}. ${breedInfo ? `Perfect for ${breedInfo.name}s who are ${breedInfo.trainability} to train.` : ''} Start with 5-10 minute sessions and gradually increase difficulty. ${breedModifier ? `Focus on ${breedModifier.focus} for best results.` : ''}`;
        break;

      case 'play':
        const gameTypes = template.gameTypes || ['interactive', 'chase', 'puzzle'];
        const materialsList = template.materials || ['toys and treats', 'household items'];
        const benefits = template.benefits || ['mental stimulation', 'bonding'];
        const gameType = gameTypes[Math.floor(Math.random() * gameTypes.length)];
        const materials = materialsList[Math.floor(Math.random() * materialsList.length)];
        const benefit = benefits[Math.floor(Math.random() * benefits.length)];
        title = `${gameType.charAt(0).toUpperCase() + gameType.slice(1)} Adventure`;
        description = `Create an exciting ${gameType} game for ${pet.name} using ${materials}. This activity promotes ${benefit} and strengthens your bond. ${breedInfo ? `Ideal for ${breedInfo.name}s with their ${breedInfo.temperament.join(', ').toLowerCase()} nature.` : ''} ${breedModifier ? `Enhance with ${breedModifier.enhance}.` : ''}`;
        break;

      case 'exercise':
        const intensity = breedInfo?.exerciseNeeds === 'high' ? 'high-energy' : breedInfo?.exerciseNeeds === 'low' ? 'gentle' : 'moderate';
        const activities = intensity === 'high-energy' ? 'running, agility, fetch' : intensity === 'gentle' ? 'walking, stretching, light play' : 'jogging, moderate play, exploration';
        title = `${intensity.charAt(0).toUpperCase() + intensity.slice(1)} Exercise Session`;
        description = `Design a ${intensity} exercise routine for ${pet.name} including ${activities}. ${breedInfo ? `Tailored for ${breedInfo.name}s who need ${breedInfo.exerciseNeeds} exercise.` : ''} Monitor ${pet.name}'s energy levels and adjust accordingly. ${breedModifier ? `Focus on ${breedModifier.focus}.` : ''}`;
        break;

      case 'relaxation':
        const type = ['massage', 'quiet bonding', 'grooming', 'meditation'][Math.floor(Math.random() * 4)];
        title = `Peaceful ${type.charAt(0).toUpperCase() + type.slice(1)} Time`;
        description = `Create a calming ${type} session for ${pet.name} in a quiet, comfortable environment. Use gentle movements, soft voice, and create positive associations with relaxation. ${breedInfo ? `Perfect for helping ${breedInfo.name}s unwind after activity.` : ''} This builds trust and deepens your emotional connection.`;
        break;

      case 'mental':
        const puzzleTypes = template.puzzleTypes || ['food puzzles', 'scent work', 'problem-solving games'];
        const skills = template.skills || ['problem-solving', 'memory recall', 'pattern recognition'];
        const puzzleType = puzzleTypes[Math.floor(Math.random() * puzzleTypes.length)];
        const skill = skills[Math.floor(Math.random() * skills.length)];
        title = `${puzzleType.charAt(0).toUpperCase() + puzzleType.slice(1)} Challenge`;
        description = `Engage ${pet.name}'s mind with ${puzzleType} that develops ${skill}. ${breedInfo ? `Great for intelligent ${breedInfo.name}s who need mental stimulation.` : ''} Start simple and gradually increase complexity. Use high-value rewards to maintain motivation. ${breedModifier ? `Enhance with ${breedModifier.enhance}.` : ''}`;
        break;

      default:
        title = `Bonding Activity for ${pet.name}`;
        description = `A personalized bonding activity designed specifically for ${pet.name}'s needs and personality.`;
    }

    return { title, description };
  }

  private getDuration(category: string, breedInfo: any): string {
    const baseDurations = {
      training: ['10-15 minutes', '15-20 minutes', '20-25 minutes'],
      play: ['15-30 minutes', '20-40 minutes', '30-45 minutes'],
      exercise: ['20-30 minutes', '30-45 minutes', '45-60 minutes'],
      relaxation: ['10-20 minutes', '15-25 minutes', '20-30 minutes'],
      mental: ['10-20 minutes', '15-25 minutes', '20-30 minutes']
    };

    const durations = baseDurations[category as keyof typeof baseDurations] || baseDurations.play;
    let index = 1; // default to medium duration

    if (breedInfo?.exerciseNeeds === 'high') index = 2;
    if (breedInfo?.exerciseNeeds === 'low') index = 0;

    return durations[index];
  }

  private getDifficulty(category: string, breedInfo: any, pet: Pet): BondingActivity['difficulty'] {
    if (breedInfo?.trainability === 'easy') {
      return category === 'training' ? 'easy' : 'medium';
    }
    if (breedInfo?.trainability === 'challenging') {
      return 'hard';
    }
    
    // Consider pet age
    if (pet.age && pet.age < 1) return 'easy';
    if (pet.age && pet.age > 8) return 'easy';
    
    return 'medium';
  }

  generateMultipleActivities(pet: Pet, count: number = 5): BondingActivity[] {
    const categories: BondingActivity['category'][] = ['training', 'play', 'exercise', 'relaxation', 'mental'];
    const activities: BondingActivity[] = [];

    for (let i = 0; i < count; i++) {
      const category = categories[i % categories.length];
      activities.push(this.generateActivity(pet, category));
    }

    return activities;
  }

  generateDailyRoutine(pet: Pet): BondingActivity[] {
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    const routine: BondingActivity[] = [];

    // Morning activity
    routine.push(this.generateActivity(pet, 'exercise'));
    
    // Midday mental stimulation
    routine.push(this.generateActivity(pet, 'mental'));
    
    // Afternoon training or play
    const afternoonCategory = breedInfo?.trainability === 'easy' ? 'training' : 'play';
    routine.push(this.generateActivity(pet, afternoonCategory));
    
    // Evening relaxation
    routine.push(this.generateActivity(pet, 'relaxation'));

    return routine;
  }
}

export const aiActivityGenerator = new AIActivityGenerator();