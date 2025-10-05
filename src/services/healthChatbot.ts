import { Pet, HealthTip } from '../types';
import { getBreedInfo, petTypeConfigs } from '../config/petTypes';

export interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: string;
  isTyping?: boolean;
}

export interface ChatSession {
  id: string;
  petId: string;
  messages: ChatMessage[];
  createdAt: string;
  lastActivity: string;
}

class HealthChatbotService {
  private knowledgeBase: Map<string, any> = new Map();
  private conversationContext: Map<string, any> = new Map();

  constructor() {
    this.initializeKnowledgeBase();
  }

  private initializeKnowledgeBase() {
    // General pet health knowledge
    this.knowledgeBase.set('vaccination', {
      keywords: ['vaccine', 'vaccination', 'shots', 'immunization'],
      response: (pet: Pet) => `For ${pet.name}, regular vaccinations are crucial. ${pet.type === 'Dog' ? 'Dogs need DHPP (Distemper, Hepatitis, Parvovirus, Parainfluenza) and Rabies vaccines annually.' : pet.type === 'Cat' ? 'Cats need FVRCP (Feline Viral Rhinotracheitis, Calicivirus, Panleukopenia) and Rabies vaccines.' : 'Consult your vet for species-specific vaccination schedules.'} Always follow your veterinarian's recommended schedule.`
    });

    this.knowledgeBase.set('nutrition', {
      keywords: ['food', 'diet', 'nutrition', 'feeding', 'eat', 'meal'],
      response: (pet: Pet) => {
        const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
        let response = `${pet.name} needs a balanced diet appropriate for their age and activity level. `;
        
        if (breedInfo) {
          if (breedInfo.size === 'large') {
            response += 'Large breeds benefit from food formulated for their size to support joint health. ';
          } else if (breedInfo.size === 'small') {
            response += 'Small breeds need smaller kibble size and may require more frequent meals. ';
          }
        }
        
        response += `Feed high-quality ${pet.type.toLowerCase()} food and avoid human foods that can be toxic. Always provide fresh water.`;
        return response;
      }
    });

    this.knowledgeBase.set('exercise', {
      keywords: ['exercise', 'walk', 'activity', 'play', 'energy', 'tired'],
      response: (pet: Pet) => {
        const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
        let response = `${pet.name} needs regular exercise for physical and mental health. `;
        
        if (breedInfo) {
          if (breedInfo.exerciseNeeds === 'high') {
            response += 'This breed requires 60-90 minutes of daily exercise including walks, runs, and active play. ';
          } else if (breedInfo.exerciseNeeds === 'medium') {
            response += 'This breed needs 30-60 minutes of daily exercise with walks and moderate play. ';
          } else {
            response += 'This breed requires gentle exercise - short walks and indoor play are sufficient. ';
          }
        }
        
        response += 'Adjust exercise based on age, health, and weather conditions.';
        return response;
      }
    });

    this.knowledgeBase.set('grooming', {
      keywords: ['grooming', 'brush', 'bath', 'nail', 'trim', 'hygiene'],
      response: (pet: Pet) => {
        const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
        let response = `Regular grooming keeps ${pet.name} healthy and comfortable. `;
        
        if (breedInfo) {
          if (breedInfo.groomingNeeds === 'high') {
            response += 'This breed requires daily brushing and professional grooming every 4-6 weeks. ';
          } else if (breedInfo.groomingNeeds === 'medium') {
            response += 'This breed needs brushing 2-3 times per week and occasional professional grooming. ';
          } else {
            response += 'This breed has minimal grooming needs - weekly brushing is usually sufficient. ';
          }
        }
        
        response += 'Regular nail trims, ear cleaning, and dental care are essential for all pets.';
        return response;
      }
    });

    this.knowledgeBase.set('symptoms', {
      keywords: ['sick', 'symptom', 'vomit', 'diarrhea', 'lethargy', 'cough', 'sneeze'],
      response: (pet: Pet) => `If ${pet.name} is showing concerning symptoms, monitor them closely. Seek immediate veterinary care for: persistent vomiting/diarrhea, difficulty breathing, lethargy, loss of appetite for 24+ hours, or any sudden behavioral changes. When in doubt, always consult your veterinarian - they know your pet's health history best.`
    });

    this.knowledgeBase.set('behavior', {
      keywords: ['behavior', 'training', 'aggressive', 'anxious', 'stress', 'bark', 'meow'],
      response: (pet: Pet) => {
        const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
        let response = `Understanding ${pet.name}'s behavior is key to their wellbeing. `;
        
        if (breedInfo) {
          response += `${breedInfo.name}s are typically ${breedInfo.temperament.join(', ').toLowerCase()}. `;
          if (breedInfo.trainability === 'easy') {
            response += 'This breed responds well to positive reinforcement training. ';
          }
        }
        
        response += 'Sudden behavior changes can indicate health issues. Provide mental stimulation, consistent routine, and positive reinforcement.';
        return response;
      }
    });

    this.knowledgeBase.set('emergency', {
      keywords: ['emergency', 'urgent', 'poison', 'toxic', 'accident', 'injury'],
      response: (pet: Pet) => `🚨 EMERGENCY SITUATIONS: If ${pet.name} has ingested something toxic, is having difficulty breathing, is unconscious, bleeding heavily, or showing signs of severe distress, contact your emergency veterinarian IMMEDIATELY. Keep your vet's emergency number handy. For poisoning, you can also call the Pet Poison Helpline: (855) 764-7661.`
    });

    this.knowledgeBase.set('age', {
      keywords: ['age', 'senior', 'puppy', 'kitten', 'old', 'young'],
      response: (pet: Pet) => {
        let response = '';
        if (pet.age) {
          if (pet.age < 1) {
            response = `${pet.name} is still young and needs frequent vet checkups, proper vaccination schedule, and age-appropriate nutrition. `;
          } else if (pet.age > 7) {
            response = `${pet.name} is entering their senior years and may need more frequent vet visits, joint support, and adjusted diet. `;
          } else {
            response = `${pet.name} is in their adult years - maintain regular vet checkups and healthy lifestyle. `;
          }
        } else {
          response = `Age-appropriate care is important for ${pet.name}. `;
        }
        response += 'Different life stages have different nutritional and health needs.';
        return response;
      }
    });
  }

  public async processMessage(message: string, pet: Pet, sessionId: string): Promise<string> {
    const normalizedMessage = message.toLowerCase().trim();
    
    // Enhanced message processing with more context awareness
    if (normalizedMessage.includes('thank') || normalizedMessage.includes('thanks')) {
      return `You're very welcome! I'm always here to help with ${pet.name}'s health and wellness. Is there anything else you'd like to know about ${pet.name}'s care?`;
    }

    if (normalizedMessage.includes('bye') || normalizedMessage.includes('goodbye')) {
      return `Goodbye! Take great care of ${pet.name}, and don't hesitate to come back if you have any health questions. Have a wonderful day! 🐾`;
    }

    // Store conversation context
    this.conversationContext.set(sessionId, {
      pet,
      lastMessage: normalizedMessage,
      timestamp: new Date().toISOString()
    });

    // Check for emergency keywords first
    const emergencyKeywords = ['emergency', 'urgent', 'poison', 'toxic', 'bleeding', 'unconscious', 'difficulty breathing'];
    if (emergencyKeywords.some(keyword => normalizedMessage.includes(keyword))) {
      return this.knowledgeBase.get('emergency')?.response(pet) || this.generateDefaultResponse(pet, normalizedMessage);
    }

    // Check for greetings
    if (this.isGreeting(normalizedMessage)) {
      return this.generateGreeting(pet);
    }

    // Check for breed-specific questions
    if (pet.breed && this.isBreedQuestion(normalizedMessage)) {
      return this.generateBreedResponse(pet);
    }

    // Find matching knowledge base entry
    for (const [category, data] of this.knowledgeBase.entries()) {
      if (data.keywords.some((keyword: string) => normalizedMessage.includes(keyword))) {
        return data.response(pet);
      }
    }

    // Handle specific health concerns by breed
    if (pet.breed) {
      const breedInfo = getBreedInfo(pet.type, pet.breed);
      if (breedInfo && this.isHealthConcernQuestion(normalizedMessage, breedInfo.healthConcerns)) {
        return this.generateHealthConcernResponse(pet, breedInfo, normalizedMessage);
      }
    }

    // Default response with helpful suggestions
    return this.generateDefaultResponse(pet, normalizedMessage);
  }

  private isGreeting(message: string): boolean {
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'];
    return greetings.some(greeting => message.includes(greeting));
  }

  private generateGreeting(pet: Pet): string {
    const petConfig = petTypeConfigs[pet.type];
    const emoji = petConfig?.emoji || '🐾';
    return `Hello! ${emoji} I'm your AI health assistant, here to help with ${pet.name}'s health and wellness questions. I have extensive knowledge about ${pet.breed ? `${pet.breed} ` : ''}${pet.type.toLowerCase()} care. What would you like to know about ${pet.name}'s health today?`;
  }

  private isBreedQuestion(message: string): boolean {
    const breedKeywords = ['breed', 'specific', 'characteristic', 'trait', 'typical'];
    return breedKeywords.some(keyword => message.includes(keyword));
  }

  private generateBreedResponse(pet: Pet): string {
    const breedInfo = getBreedInfo(pet.type, pet.breed!);
    if (!breedInfo) return `I don't have specific information about ${pet.breed} breeds.`;

    return `${pet.breed}s like ${pet.name} are wonderful companions! Here's what you should know:

🏃 **Exercise Needs**: ${breedInfo.exerciseNeeds} - ${this.getExerciseDescription(breedInfo.exerciseNeeds)}
✂️ **Grooming**: ${breedInfo.groomingNeeds} maintenance required
📏 **Size**: ${breedInfo.size} breed
⏰ **Lifespan**: ${breedInfo.lifespan}
🧠 **Trainability**: ${breedInfo.trainability}

**Common Health Concerns**: ${breedInfo.healthConcerns.slice(0, 3).join(', ')}

**Temperament**: ${breedInfo.temperament.join(', ')}

Would you like specific advice about any of these aspects of ${pet.name}'s care?`;
  }

  private getExerciseDescription(level: string): string {
    switch (level) {
      case 'high': return 'Needs 60-90 minutes of daily activity';
      case 'medium': return 'Requires 30-60 minutes of daily exercise';
      case 'low': return 'Light exercise and indoor play sufficient';
      default: return 'Moderate exercise recommended';
    }
  }

  private isHealthConcernQuestion(message: string, healthConcerns: string[]): boolean {
    return healthConcerns.some(concern => 
      message.includes(concern.toLowerCase()) || 
      concern.toLowerCase().split(' ').some(word => message.includes(word))
    );
  }

  private generateHealthConcernResponse(pet: Pet, breedInfo: any, message: string): string {
    const concernFound = breedInfo.healthConcerns.find((concern: string) => 
      message.includes(concern.toLowerCase()) || 
      concern.toLowerCase().split(' ').some((word: string) => message.includes(word))
    );

    if (!concernFound) return this.generateDefaultResponse(pet, message);

    return `${concernFound} is indeed a concern for ${pet.breed}s like ${pet.name}. Here's what you should know:

🏥 **Prevention**: Regular veterinary checkups are crucial for early detection
📋 **Monitoring**: Watch for symptoms and behavioral changes
💊 **Management**: Follow your vet's recommendations for prevention/treatment
🍽️ **Diet**: Proper nutrition can help manage many health conditions
🏃 **Exercise**: Appropriate activity levels for the condition

**Important**: This is general information. Always consult with your veterinarian for ${pet.name}'s specific health needs and any concerning symptoms. They can provide personalized advice based on ${pet.name}'s health history and current condition.

Would you like more specific information about managing this condition?`;
  }

  private generateDefaultResponse(pet: Pet, message: string): string {
    const suggestions = [
      `Ask about ${pet.name}'s nutrition and diet`,
      `Learn about exercise needs for ${pet.breed || pet.type}`,
      `Get grooming tips and schedules`,
      `Understand vaccination requirements`,
      `Recognize symptoms to watch for`,
      `Get breed-specific health information`
    ];

    // More intelligent default responses based on message content
    if (message.includes('pain') || message.includes('hurt')) {
      return `I understand you're concerned about ${pet.name} potentially being in pain. This is always something to take seriously. Look for signs like:\n\n• Changes in behavior or appetite\n• Reluctance to move or play\n• Excessive panting or restlessness\n• Hiding or seeking more attention than usual\n\nIf you notice any of these signs, please contact your veterinarian promptly. They can properly assess ${pet.name} and provide appropriate pain management if needed.\n\nWhat specific behaviors have you noticed that concern you?`;
    }

    if (message.includes('cost') || message.includes('expensive') || message.includes('money')) {
      return `I understand that pet care costs can be a concern. Here are some ways to manage ${pet.name}'s health expenses:\n\n• Preventive care is often less expensive than treating problems later\n• Consider pet insurance for unexpected medical costs\n• Ask your vet about payment plans or wellness packages\n• Keep up with regular dental care to prevent costly procedures\n• Maintain a healthy weight to prevent obesity-related issues\n\nWould you like specific advice about preventive care for ${pet.name}?`;
    }

    return `I want to help with ${pet.name}'s health! While I didn't find specific information about "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}", I can assist with many health topics:

${suggestions.map(suggestion => `• ${suggestion}`).join('\n')}

Try asking something like:
• "What should I feed ${pet.name}?"
• "How much exercise does ${pet.name} need?"
• "What health issues should I watch for?"
• "Tell me about ${pet.breed || pet.type} health"
• "What are signs of illness in ${pet.type.toLowerCase()}s?"
• "How often should ${pet.name} see the vet?"

What specific aspect of ${pet.name}'s health would you like to know about?`;
  }

  public getSuggestedQuestions(pet: Pet): string[] {
    const suggestions = [
      `What should I feed ${pet.name}?`,
      `How much exercise does ${pet.name} need?`,
      `What are common health issues for ${pet.breed || pet.type}s?`,
      `How often should ${pet.name} see the vet?`,
      `What symptoms should I watch for in ${pet.name}?`
    ];

    if (pet.breed) {
      suggestions.push(`Tell me about ${pet.breed} health concerns`);
      suggestions.push(`What's special about caring for a ${pet.breed}?`);
    }

    if (pet.age) {
      if (pet.age < 1) {
        suggestions.push(`What do I need to know about caring for a young ${pet.type.toLowerCase()}?`);
      } else if (pet.age > 7) {
        suggestions.push(`How should I care for my senior ${pet.type.toLowerCase()}?`);
      }
    }

    return suggestions;
  }
}

export const healthChatbot = new HealthChatbotService();