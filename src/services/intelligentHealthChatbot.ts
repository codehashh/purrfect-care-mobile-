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

class IntelligentHealthChatbot {
  private conversationContext: Map<string, any> = new Map();
  private medicalKnowledge: Map<string, any> = new Map();

  constructor() {
    this.initializeMedicalKnowledge();
  }

  private initializeMedicalKnowledge() {
    // Comprehensive medical knowledge base
    this.medicalKnowledge.set('symptoms', {
      vomiting: {
        causes: ['dietary indiscretion', 'food poisoning', 'intestinal blockage', 'kidney disease', 'liver disease'],
        urgency: 'high',
        advice: 'Monitor frequency and consistency. Seek immediate vet care if persistent, contains blood, or accompanied by lethargy.',
        homecare: 'Withhold food for 12-24 hours, provide small amounts of water, bland diet when resuming feeding.'
      },
      diarrhea: {
        causes: ['dietary changes', 'stress', 'parasites', 'bacterial infections', 'inflammatory bowel disease'],
        urgency: 'medium',
        advice: 'Monitor for dehydration signs. Seek vet care if bloody, persistent over 24 hours, or with other symptoms.',
        homecare: 'Bland diet (boiled chicken and rice), probiotics, ensure hydration, gradual food transition.'
      },
      lethargy: {
        causes: ['illness', 'pain', 'depression', 'medication side effects', 'age-related changes'],
        urgency: 'medium',
        advice: 'Sudden onset lethargy requires immediate attention. Gradual changes may indicate chronic conditions.',
        homecare: 'Monitor appetite, water intake, and bathroom habits. Encourage gentle activity if appropriate.'
      },
      coughing: {
        causes: ['kennel cough', 'heart disease', 'tracheal collapse', 'allergies', 'foreign objects'],
        urgency: 'medium',
        advice: 'Persistent coughing, especially with exercise intolerance, requires veterinary evaluation.',
        homecare: 'Humidifier, avoid irritants, monitor for breathing difficulties.'
      },
      seizures: {
        causes: ['epilepsy', 'toxins', 'brain tumors', 'metabolic disorders', 'infections'],
        urgency: 'emergency',
        advice: 'EMERGENCY: Seek immediate veterinary care. Time seizures, keep pet safe, do not put hands near mouth.',
        homecare: 'Create safe environment, note triggers, maintain seizure log.'
      }
    });

    this.medicalKnowledge.set('nutrition', {
      puppyKitten: {
        requirements: 'High protein (22-32%), high fat (8-22%), frequent meals (3-4x daily)',
        foods: 'Age-appropriate puppy/kitten formula, wet food for hydration',
        avoid: 'Adult food, overfeeding, sudden diet changes'
      },
      adult: {
        requirements: 'Balanced protein (18-25%), moderate fat (5-15%), 2 meals daily',
        foods: 'High-quality commercial diet, species-appropriate',
        avoid: 'Table scraps, excessive treats, poor quality foods'
      },
      senior: {
        requirements: 'Easily digestible, joint support, kidney-friendly if needed',
        foods: 'Senior-specific formulas, softer textures if dental issues',
        avoid: 'High phosphorus if kidney disease, hard-to-digest foods'
      },
      therapeutic: {
        kidney: 'Reduced protein and phosphorus, increased omega-3 fatty acids',
        heart: 'Low sodium, taurine supplementation for cats',
        diabetes: 'High fiber, consistent carbohydrates, weight management',
        allergies: 'Limited ingredient diets, novel proteins, elimination trials'
      }
    });

    this.medicalKnowledge.set('preventive', {
      vaccinations: {
        dogs: {
          core: 'DHPP (Distemper, Hepatitis, Parvovirus, Parainfluenza), Rabies',
          noncore: 'Bordetella, Lyme, Leptospirosis (based on risk factors)',
          schedule: 'Puppy series starting 6-8 weeks, boosters annually or per vet recommendation'
        },
        cats: {
          core: 'FVRCP (Feline Viral Rhinotracheitis, Calicivirus, Panleukopenia), Rabies',
          noncore: 'FeLV (for outdoor cats), FIV testing',
          schedule: 'Kitten series starting 6-8 weeks, boosters annually or per vet recommendation'
        }
      },
      parasite: {
        internal: 'Monthly heartworm prevention, regular deworming, fecal examinations',
        external: 'Flea and tick prevention, regular grooming, environmental control'
      },
      dental: {
        homecare: 'Daily brushing, dental chews, water additives',
        professional: 'Annual dental cleanings under anesthesia, dental X-rays'
      }
    });

    this.medicalKnowledge.set('emergency', {
      signs: [
        'Difficulty breathing or choking',
        'Unconsciousness or collapse',
        'Severe bleeding',
        'Suspected poisoning',
        'Seizures',
        'Bloat (distended abdomen with retching)',
        'Trauma (hit by car, falls)',
        'Heatstroke',
        'Severe pain or distress'
      ],
      actions: {
        breathing: 'Clear airway, check for foreign objects, perform rescue breathing if trained',
        bleeding: 'Apply direct pressure with clean cloth, elevate if possible',
        poisoning: 'Contact poison control, bring packaging, do not induce vomiting unless instructed',
        seizures: 'Keep safe, time duration, do not restrain, seek immediate care',
        bloat: 'EMERGENCY - immediate veterinary care required, do not give food or water'
      }
    });
  }

  public async processMessage(message: string, pet: Pet, sessionId: string): Promise<string> {
    const normalizedMessage = message.toLowerCase().trim();
    
    // Store conversation context
    this.conversationContext.set(sessionId, {
      pet,
      lastMessage: normalizedMessage,
      timestamp: new Date().toISOString(),
      messageHistory: this.conversationContext.get(sessionId)?.messageHistory || []
    });

    // Add current message to history
    const context = this.conversationContext.get(sessionId);
    context.messageHistory.push(normalizedMessage);
    if (context.messageHistory.length > 10) {
      context.messageHistory = context.messageHistory.slice(-10); // Keep last 10 messages
    }

    // Handle greetings
    if (this.isGreeting(normalizedMessage)) {
      return this.generateGreeting(pet);
    }

    // Handle thanks/goodbye
    if (normalizedMessage.includes('thank') || normalizedMessage.includes('thanks')) {
      return `You're very welcome! I'm always here to help with ${pet.name}'s health. Remember, while I provide evidence-based information, always consult your veterinarian for personalized medical advice. Is there anything else about ${pet.name}'s health you'd like to discuss?`;
    }

    if (normalizedMessage.includes('bye') || normalizedMessage.includes('goodbye')) {
      return `Goodbye! Take excellent care of ${pet.name}. Remember to schedule regular vet checkups and don't hesitate to return if you have any health concerns. Wishing you and ${pet.name} the best of health! 🐾`;
    }

    // Emergency detection
    if (this.detectEmergency(normalizedMessage)) {
      return this.handleEmergency(pet, normalizedMessage);
    }

    // Symptom analysis
    const symptomResponse = this.analyzeSymptoms(pet, normalizedMessage);
    if (symptomResponse) return symptomResponse;

    // Nutrition guidance
    const nutritionResponse = this.provideNutritionGuidance(pet, normalizedMessage);
    if (nutritionResponse) return nutritionResponse;

    // Preventive care
    const preventiveResponse = this.providePreventiveCare(pet, normalizedMessage);
    if (preventiveResponse) return preventiveResponse;

    // Breed-specific health information
    const breedResponse = this.provideBreedSpecificInfo(pet, normalizedMessage);
    if (breedResponse) return breedResponse;

    // Medication and treatment questions
    const medicationResponse = this.handleMedicationQuestions(pet, normalizedMessage);
    if (medicationResponse) return medicationResponse;

    // Behavioral health
    const behaviorResponse = this.handleBehavioralHealth(pet, normalizedMessage);
    if (behaviorResponse) return behaviorResponse;

    // Age-specific care
    const ageResponse = this.provideAgeSpecificCare(pet, normalizedMessage);
    if (ageResponse) return ageResponse;

    // General health maintenance
    const maintenanceResponse = this.provideGeneralMaintenance(pet, normalizedMessage);
    if (maintenanceResponse) return maintenanceResponse;

    // Default intelligent response
    return this.generateIntelligentDefault(pet, normalizedMessage, context);
  }

  private isGreeting(message: string): boolean {
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'start', 'help'];
    return greetings.some(greeting => message.includes(greeting));
  }

  private generateGreeting(pet: Pet): string {
    const petConfig = petTypeConfigs[pet.type];
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    
    return `Hello! ${petConfig?.emoji || '🐾'} I'm your AI veterinary health assistant, here to provide evidence-based guidance for ${pet.name}'s health and wellness.

**About ${pet.name}:**
${pet.breed ? `• Breed: ${pet.breed}` : `• Type: ${pet.type}`}
${pet.age ? `• Age: ${pet.age} years old` : ''}
${pet.weight ? `• Weight: ${pet.weight} lbs` : ''}

${breedInfo ? `**${pet.breed} Health Considerations:**
• Common concerns: ${breedInfo.healthConcerns.slice(0, 2).join(', ')}
• Exercise needs: ${breedInfo.exerciseNeeds}
• Lifespan: ${breedInfo.lifespan}

` : ''}**I can help with:**
• Symptom assessment and when to see a vet
• Nutrition and diet recommendations
• Preventive care schedules
• Breed-specific health guidance
• Emergency situations
• Medication questions
• Behavioral health concerns

**Important:** I provide educational information based on veterinary science, but I cannot replace professional veterinary diagnosis or treatment. Always consult your veterinarian for medical decisions.

What specific health question do you have about ${pet.name} today?`;
  }

  private detectEmergency(message: string): boolean {
    const emergencyKeywords = [
      'emergency', 'urgent', 'help', 'dying', 'collapsed', 'unconscious',
      'bleeding', 'choking', 'seizure', 'convulsion', 'poison', 'toxic',
      'hit by car', 'accident', 'trauma', 'difficulty breathing', 'gasping',
      'bloat', 'swollen belly', 'heatstroke', 'overheating', 'blue gums',
      'pale gums', 'severe pain', 'screaming', 'paralyzed', 'can\'t move'
    ];
    
    return emergencyKeywords.some(keyword => message.includes(keyword));
  }

  private handleEmergency(pet: Pet, message: string): string {
    return `🚨 **EMERGENCY SITUATION DETECTED** 🚨

**IMMEDIATE ACTION REQUIRED:**

1. **Contact your emergency veterinarian NOW** or go to the nearest emergency animal hospital
2. **Call ahead** to let them know you're coming
3. **Keep ${pet.name} calm** and handle gently
4. **Do not give food, water, or medications** unless specifically instructed by a vet

**Emergency Contacts:**
• Your regular veterinarian's emergency line
• Nearest 24-hour emergency animal hospital
• Pet Poison Helpline: (855) 764-7661 (if poisoning suspected)

**While transporting ${pet.name}:**
• Keep them warm and comfortable
• Minimize movement if trauma is suspected
• Bring any medications, recent lab results, or suspected toxins
• Have someone else drive if possible

**This is NOT the time for home remedies or waiting.** Professional veterinary care is essential for emergency situations.

Is ${pet.name} currently safe and are you able to transport them to emergency care?`;
  }

  private analyzeSymptoms(pet: Pet, message: string): string | null {
    const symptoms = this.medicalKnowledge.get('symptoms');
    
    for (const [symptom, info] of Object.entries(symptoms)) {
      if (message.includes(symptom) || this.findSynonyms(symptom, message)) {
        const symptomInfo = info as any;
        const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
        
        let response = `**${pet.name}'s ${symptom.charAt(0).toUpperCase() + symptom.slice(1)} - Health Assessment**\n\n`;
        
        response += `**Possible Causes:**\n${symptomInfo.causes.map((cause: string) => `• ${cause}`).join('\n')}\n\n`;
        
        response += `**Urgency Level:** ${symptomInfo.urgency.toUpperCase()}\n\n`;
        
        response += `**Veterinary Advice:**\n${symptomInfo.advice}\n\n`;
        
        if (symptomInfo.homecare) {
          response += `**Supportive Home Care:**\n${symptomInfo.homecare}\n\n`;
        }
        
        if (breedInfo && breedInfo.healthConcerns.some((concern: string) => 
          concern.toLowerCase().includes(symptom) || message.includes(concern.toLowerCase())
        )) {
          response += `**${pet.breed} Specific Considerations:**\n${pet.breed}s are predisposed to certain conditions that may cause ${symptom}. This makes veterinary evaluation especially important.\n\n`;
        }
        
        if (pet.age) {
          if (pet.age < 1) {
            response += `**Puppy/Kitten Note:** Young animals can deteriorate quickly. Monitor closely and seek care promptly.\n\n`;
          } else if (pet.age > 7) {
            response += `**Senior Pet Note:** Older pets may have underlying conditions that complicate symptoms. Regular monitoring is crucial.\n\n`;
          }
        }
        
        response += `**When to Seek Immediate Care:**\n• Symptoms worsen or don't improve within 24 hours\n• Additional symptoms develop\n• ${pet.name} seems distressed or in pain\n• You're concerned about their condition\n\n`;
        
        response += `**Remember:** This assessment is educational. Your veterinarian can provide personalized diagnosis and treatment based on ${pet.name}'s complete health history and physical examination.`;
        
        return response;
      }
    }
    
    return null;
  }

  private findSynonyms(symptom: string, message: string): boolean {
    const synonyms: { [key: string]: string[] } = {
      vomiting: ['throwing up', 'puking', 'sick', 'nausea', 'retching'],
      diarrhea: ['loose stool', 'runny poop', 'soft stool', 'liquid stool'],
      lethargy: ['tired', 'sleepy', 'weak', 'sluggish', 'inactive', 'low energy'],
      coughing: ['cough', 'hacking', 'gagging', 'choking sounds'],
      seizures: ['convulsions', 'fits', 'shaking', 'tremors', 'spasms']
    };
    
    return synonyms[symptom]?.some(synonym => message.includes(synonym)) || false;
  }

  private provideNutritionGuidance(pet: Pet, message: string): string | null {
    const nutritionKeywords = ['food', 'diet', 'nutrition', 'feeding', 'eat', 'meal', 'hungry', 'appetite', 'weight'];
    
    if (!nutritionKeywords.some(keyword => message.includes(keyword))) return null;
    
    const nutrition = this.medicalKnowledge.get('nutrition');
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    
    let ageCategory = 'adult';
    if (pet.age && pet.age < 1) ageCategory = 'puppyKitten';
    if (pet.age && pet.age > 7) ageCategory = 'senior';
    
    const ageNutrition = nutrition[ageCategory];
    
    let response = `**Nutrition Guidance for ${pet.name}**\n\n`;
    
    response += `**Age-Appropriate Nutrition (${ageCategory}):**\n`;
    response += `• Requirements: ${ageNutrition.requirements}\n`;
    response += `• Recommended foods: ${ageNutrition.foods}\n`;
    response += `• Avoid: ${ageNutrition.avoid}\n\n`;
    
    if (breedInfo) {
      response += `**${pet.breed} Specific Considerations:**\n`;
      if (breedInfo.size === 'large' || breedInfo.size === 'giant') {
        response += `• Large breed formula to support proper growth and joint health\n`;
        response += `• Controlled calcium and phosphorus levels\n`;
        response += `• Multiple smaller meals to prevent bloat\n`;
      } else if (breedInfo.size === 'small') {
        response += `• Small kibble size for easier eating\n`;
        response += `• Higher calorie density due to faster metabolism\n`;
        response += `• More frequent meals (3-4 times daily)\n`;
      }
      
      if (breedInfo.healthConcerns.some((concern: string) => concern.toLowerCase().includes('heart'))) {
        response += `• Consider low-sodium diet for heart health\n`;
      }
      
      if (breedInfo.healthConcerns.some((concern: string) => concern.toLowerCase().includes('kidney'))) {
        response += `• Monitor protein levels, may need kidney-supportive diet\n`;
      }
      
      response += '\n';
    }
    
    response += `**General Feeding Guidelines:**\n`;
    response += `• Feed at consistent times daily\n`;
    response += `• Measure portions to prevent obesity\n`;
    response += `• Fresh water available at all times\n`;
    response += `• Transition foods gradually over 7-10 days\n`;
    response += `• Monitor body condition score regularly\n\n`;
    
    response += `**Foods to NEVER Give ${pet.name}:**\n`;
    if (pet.type === 'Dog') {
      response += `• Chocolate, grapes, raisins, onions, garlic\n• Xylitol (artificial sweetener)\n• Macadamia nuts, avocado\n• Alcohol, caffeine\n`;
    } else if (pet.type === 'Cat') {
      response += `• Onions, garlic, chocolate\n• Grapes, raisins\n• Alcohol, caffeine\n• Raw fish, liver in large amounts\n`;
    }
    
    response += `\n**When to Consult Your Vet:**\n`;
    response += `• Sudden appetite changes\n• Weight loss or gain\n• Digestive issues\n• Food allergies or sensitivities\n• Dietary management of health conditions`;
    
    return response;
  }

  private providePreventiveCare(pet: Pet, message: string): string | null {
    const preventiveKeywords = ['vaccine', 'vaccination', 'shots', 'checkup', 'wellness', 'prevention', 'flea', 'tick', 'heartworm', 'dental'];
    
    if (!preventiveKeywords.some(keyword => message.includes(keyword))) return null;
    
    const preventive = this.medicalKnowledge.get('preventive');
    const petTypeKey = pet.type.toLowerCase() + 's';
    const vaccineInfo = preventive.vaccinations[petTypeKey] || preventive.vaccinations.dogs;
    
    let response = `**Preventive Care Plan for ${pet.name}**\n\n`;
    
    response += `**Vaccination Schedule:**\n`;
    response += `• Core vaccines: ${vaccineInfo.core}\n`;
    response += `• Non-core vaccines: ${vaccineInfo.noncore}\n`;
    response += `• Schedule: ${vaccineInfo.schedule}\n\n`;
    
    response += `**Parasite Prevention:**\n`;
    response += `• Internal parasites: ${preventive.parasite.internal}\n`;
    response += `• External parasites: ${preventive.parasite.external}\n\n`;
    
    response += `**Dental Care:**\n`;
    response += `• Home care: ${preventive.dental.homecare}\n`;
    response += `• Professional care: ${preventive.dental.professional}\n\n`;
    
    if (pet.age) {
      response += `**Age-Specific Recommendations:**\n`;
      if (pet.age < 1) {
        response += `• Puppy/kitten vaccine series every 3-4 weeks until 16 weeks\n`;
        response += `• Spay/neuter discussion around 6 months\n`;
        response += `• Socialization and basic training\n`;
      } else if (pet.age > 7) {
        response += `• Senior wellness exams every 6 months\n`;
        response += `• Blood work to monitor organ function\n`;
        response += `• Joint health monitoring\n`;
        response += `• Cognitive health assessment\n`;
      } else {
        response += `• Annual wellness examinations\n`;
        response += `• Annual blood work baseline\n`;
        response += `• Maintain ideal body weight\n`;
      }
      response += '\n';
    }
    
    response += `**Wellness Examination Schedule:**\n`;
    response += `• ${pet.age && pet.age > 7 ? 'Every 6 months' : 'Annually'} for comprehensive health assessment\n`;
    response += `• Physical examination, weight monitoring\n`;
    response += `• Discussion of diet, exercise, behavior\n`;
    response += `• Update vaccinations as needed\n`;
    response += `• Early disease detection screening\n\n`;
    
    response += `**Remember:** Preventive care is the most effective way to ensure ${pet.name} lives a long, healthy life. Your veterinarian can customize this plan based on ${pet.name}'s specific needs and risk factors.`;
    
    return response;
  }

  private provideBreedSpecificInfo(pet: Pet, message: string): string | null {
    if (!pet.breed || !message.includes('breed')) return null;
    
    const breedInfo = getBreedInfo(pet.type, pet.breed);
    if (!breedInfo) return null;
    
    let response = `**${pet.breed} Health Profile for ${pet.name}**\n\n`;
    
    response += `**Breed Characteristics:**\n`;
    response += `• Size: ${breedInfo.size}\n`;
    response += `• Lifespan: ${breedInfo.lifespan}\n`;
    response += `• Exercise needs: ${breedInfo.exerciseNeeds}\n`;
    response += `• Grooming needs: ${breedInfo.groomingNeeds}\n`;
    response += `• Trainability: ${breedInfo.trainability}\n\n`;
    
    response += `**Temperament:**\n${breedInfo.temperament.map(trait => `• ${trait}`).join('\n')}\n\n`;
    
    response += `**Common Health Concerns:**\n${breedInfo.healthConcerns.map(concern => `• ${concern}`).join('\n')}\n\n`;
    
    response += `**Special Care Requirements:**\n${breedInfo.specialCare.map(care => `• ${care}`).join('\n')}\n\n`;
    
    response += `**Health Monitoring Recommendations:**\n`;
    breedInfo.healthConcerns.forEach((concern: string) => {
      if (concern.toLowerCase().includes('hip') || concern.toLowerCase().includes('joint')) {
        response += `• Regular orthopedic evaluations, maintain healthy weight\n`;
      }
      if (concern.toLowerCase().includes('heart')) {
        response += `• Annual cardiac screening, monitor for exercise intolerance\n`;
      }
      if (concern.toLowerCase().includes('eye')) {
        response += `• Regular ophthalmologic examinations\n`;
      }
      if (concern.toLowerCase().includes('kidney')) {
        response += `• Regular blood work to monitor kidney function\n`;
      }
    });
    
    response += `\n**Preventive Strategies:**\n`;
    response += `• Work with a veterinarian familiar with ${pet.breed}s\n`;
    response += `• Consider genetic testing for hereditary conditions\n`;
    response += `• Maintain breed-appropriate exercise and mental stimulation\n`;
    response += `• Follow breed-specific nutritional guidelines\n`;
    response += `• Early intervention for breed-related health issues\n\n`;
    
    response += `**Bonding and Training Tips:**\n${breedInfo.bondingTips.map(tip => `• ${tip}`).join('\n')}`;
    
    return response;
  }

  private handleMedicationQuestions(pet: Pet, message: string): string | null {
    const medicationKeywords = ['medication', 'medicine', 'drug', 'pill', 'dose', 'dosage', 'treatment', 'prescription'];
    
    if (!medicationKeywords.some(keyword => message.includes(keyword))) return null;
    
    let response = `**Medication Safety for ${pet.name}**\n\n`;
    
    response += `**IMPORTANT:** Never give ${pet.name} human medications without veterinary approval. Many human drugs are toxic to pets.\n\n`;
    
    response += `**Safe Medication Practices:**\n`;
    response += `• Always follow veterinary instructions exactly\n`;
    response += `• Give medications at prescribed times\n`;
    response += `• Complete the full course, even if ${pet.name} seems better\n`;
    response += `• Store medications safely away from pets and children\n`;
    response += `• Never share medications between pets\n\n`;
    
    response += `**Common Toxic Human Medications:**\n`;
    response += `• Ibuprofen, acetaminophen, aspirin\n`;
    response += `• Antidepressants and anxiety medications\n`;
    response += `• ADHD medications\n`;
    response += `• Sleep aids and muscle relaxants\n`;
    response += `• Heart medications\n\n`;
    
    response += `**Signs of Medication Toxicity:**\n`;
    response += `• Vomiting, diarrhea, loss of appetite\n`;
    response += `• Lethargy or hyperactivity\n`;
    response += `• Difficulty breathing\n`;
    response += `• Seizures or tremors\n`;
    response += `• Changes in urination\n\n`;
    
    response += `**If Medication Problems Occur:**\n`;
    response += `• Contact your veterinarian immediately\n`;
    response += `• Have the medication bottle/information ready\n`;
    response += `• Note the time and amount given\n`;
    response += `• Monitor ${pet.name} closely\n\n`;
    
    response += `**Questions for Your Veterinarian:**\n`;
    response += `• What are the potential side effects?\n`;
    response += `• How should I give this medication?\n`;
    response += `• What if I miss a dose?\n`;
    response += `• Are there drug interactions to avoid?\n`;
    response += `• How will we monitor effectiveness?\n\n`;
    
    response += `For specific medication questions about ${pet.name}'s current treatments, please consult your veterinarian who has access to their complete medical history.`;
    
    return response;
  }

  private handleBehavioralHealth(pet: Pet, message: string): string | null {
    const behaviorKeywords = ['behavior', 'aggressive', 'anxiety', 'stress', 'fearful', 'destructive', 'barking', 'meowing', 'litter box', 'house training'];
    
    if (!behaviorKeywords.some(keyword => message.includes(keyword))) return null;
    
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    
    let response = `**Behavioral Health Assessment for ${pet.name}**\n\n`;
    
    response += `**Understanding Behavior:**\nBehavior problems often have underlying medical causes. A veterinary examination should be the first step to rule out pain, illness, or neurological issues.\n\n`;
    
    if (breedInfo) {
      response += `**${pet.breed} Behavioral Tendencies:**\n`;
      response += `• Typical temperament: ${breedInfo.temperament.join(', ')}\n`;
      response += `• Trainability: ${breedInfo.trainability}\n`;
      response += `• Exercise needs: ${breedInfo.exerciseNeeds} (unmet needs can cause behavioral issues)\n\n`;
    }
    
    response += `**Common Behavioral Issues and Solutions:**\n\n`;
    
    if (pet.type === 'Dog') {
      response += `**Excessive Barking:**\n• Identify triggers (boredom, anxiety, territorial)\n• Increase mental and physical stimulation\n• Positive reinforcement training\n• Consider anti-anxiety interventions if stress-related\n\n`;
      
      response += `**Destructive Behavior:**\n• Often indicates insufficient exercise or mental stimulation\n• Provide appropriate chew toys\n• Crate training when unsupervised\n• Address separation anxiety if present\n\n`;
      
      response += `**House Training Issues:**\n• Rule out medical causes (UTI, digestive issues)\n• Return to basic training principles\n• Consistent schedule and supervision\n• Clean accidents thoroughly with enzymatic cleaner\n\n`;
    } else if (pet.type === 'Cat') {
      response += `**Litter Box Problems:**\n• Medical evaluation first (UTI, arthritis, digestive issues)\n• Ensure clean, accessible litter boxes\n• One box per cat plus one extra\n• Consider litter type and box location\n\n`;
      
      response += `**Excessive Vocalization:**\n• May indicate pain, cognitive dysfunction, or attention-seeking\n• Increase environmental enrichment\n• Maintain consistent routine\n• Consider medical evaluation for senior cats\n\n`;
      
      response += `**Scratching Furniture:**\n• Provide appropriate scratching surfaces\n• Use positive reinforcement\n• Consider nail caps or regular trimming\n• Address stress factors in environment\n\n`;
    }
    
    response += `**When to Seek Professional Help:**\n`;
    response += `• Sudden behavioral changes\n• Aggressive behavior toward people or other pets\n• Self-destructive behaviors\n• Severe anxiety or phobias\n• Behaviors that don't improve with basic interventions\n\n`;
    
    response += `**Treatment Options:**\n`;
    response += `• Veterinary behaviorist consultation\n• Certified professional dog trainer (for dogs)\n• Environmental modifications\n• Anti-anxiety medications when appropriate\n• Behavior modification protocols\n\n`;
    
    response += `**Remember:** Punishment-based training can worsen behavioral problems. Positive reinforcement and addressing underlying causes are most effective.`;
    
    return response;
  }

  private provideAgeSpecificCare(pet: Pet, message: string): string | null {
    if (!pet.age) return null;
    
    const ageKeywords = ['age', 'old', 'young', 'puppy', 'kitten', 'senior', 'elderly', 'geriatric'];
    if (!ageKeywords.some(keyword => message.includes(keyword))) return null;
    
    let response = `**Age-Specific Health Care for ${pet.name} (${pet.age} years old)**\n\n`;
    
    if (pet.age < 1) {
      response += `**Puppy/Kitten Care (Under 1 Year):**\n\n`;
      response += `**Health Priorities:**\n`;
      response += `• Complete vaccination series\n`;
      response += `• Parasite prevention and deworming\n`;
      response += `• Spay/neuter timing discussion\n`;
      response += `• Growth monitoring and nutrition\n`;
      response += `• Socialization and basic training\n\n`;
      
      response += `**Common Young Pet Issues:**\n`;
      response += `• Teething and chewing behaviors\n`;
      response += `• House training challenges\n`;
      response += `• Intestinal parasites\n`;
      response += `• Upper respiratory infections\n`;
      response += `• Hypoglycemia (especially small breeds)\n\n`;
      
      response += `**Feeding Guidelines:**\n`;
      response += `• High-quality puppy/kitten food\n`;
      response += `• 3-4 meals daily until 6 months\n`;
      response += `• Monitor growth rate\n`;
      response += `• Avoid overfeeding\n\n`;
      
    } else if (pet.age >= 1 && pet.age <= 7) {
      response += `**Adult Care (1-7 Years):**\n\n`;
      response += `**Health Maintenance:**\n`;
      response += `• Annual wellness examinations\n`;
      response += `• Annual vaccinations as recommended\n`;
      response += `• Dental care and monitoring\n`;
      response += `• Weight management\n`;
      response += `• Parasite prevention\n\n`;
      
      response += `**Common Adult Pet Issues:**\n`;
      response += `• Dental disease\n`;
      response += `• Obesity\n`;
      response += `• Allergies\n`;
      response += `• Orthopedic injuries\n`;
      response += `• Reproductive health concerns\n\n`;
      
    } else {
      response += `**Senior Care (7+ Years):**\n\n`;
      response += `**Enhanced Health Monitoring:**\n`;
      response += `• Bi-annual wellness examinations\n`;
      response += `• Regular blood work (kidney, liver, thyroid function)\n`;
      response += `• Blood pressure monitoring\n`;
      response += `• Orthopedic evaluation\n`;
      response += `• Cognitive assessment\n\n`;
      
      response += `**Common Senior Pet Issues:**\n`;
      response += `• Arthritis and joint disease\n`;
      response += `• Kidney disease\n`;
      response += `• Heart disease\n`;
      response += `• Cognitive dysfunction\n`;
      response += `• Cancer screening\n`;
      response += `• Vision and hearing changes\n\n`;
      
      response += `**Senior Care Strategies:**\n`;
      response += `• Joint supplements and pain management\n`;
      response += `• Senior-appropriate diet\n`;
      response += `• Modified exercise routines\n`;
      response += `• Environmental modifications for comfort\n`;
      response += `• Mental stimulation to maintain cognitive function\n\n`;
      
      response += `**Quality of Life Considerations:**\n`;
      response += `• Pain assessment and management\n`;
      response += `• Mobility support\n`;
      response += `• Comfort measures\n`;
      response += `• Regular quality of life evaluations\n`;
    }
    
    response += `**Age-Related Veterinary Schedule:**\n`;
    if (pet.age < 1) {
      response += `• Every 3-4 weeks until 16 weeks for vaccines\n• Monthly until 6 months for growth monitoring\n`;
    } else if (pet.age <= 7) {
      response += `• Annual comprehensive examinations\n• As needed for illness or concerns\n`;
    } else {
      response += `• Every 6 months for wellness monitoring\n• More frequent monitoring for chronic conditions\n`;
    }
    
    return response;
  }

  private provideGeneralMaintenance(pet: Pet, message: string): string | null {
    const maintenanceKeywords = ['grooming', 'bathing', 'nails', 'ears', 'teeth', 'dental', 'exercise', 'activity'];
    
    if (!maintenanceKeywords.some(keyword => message.includes(keyword))) return null;
    
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    
    let response = `**General Health Maintenance for ${pet.name}**\n\n`;
    
    response += `**Grooming and Hygiene:**\n`;
    if (breedInfo) {
      response += `• Grooming needs: ${breedInfo.groomingNeeds}\n`;
      if (breedInfo.groomingNeeds === 'high') {
        response += `• Daily brushing required to prevent matting\n• Professional grooming every 4-6 weeks\n`;
      } else if (breedInfo.groomingNeeds === 'medium') {
        response += `• Brushing 2-3 times per week\n• Professional grooming every 6-8 weeks\n`;
      } else {
        response += `• Weekly brushing sufficient\n• Professional grooming as needed\n`;
      }
    }
    
    response += `• Nail trimming every 2-4 weeks\n`;
    response += `• Ear cleaning weekly or as needed\n`;
    response += `• Dental care daily (brushing preferred)\n`;
    response += `• Bathing as needed (monthly or when dirty)\n\n`;
    
    response += `**Exercise Requirements:**\n`;
    if (breedInfo) {
      response += `• Exercise needs: ${breedInfo.exerciseNeeds}\n`;
      if (breedInfo.exerciseNeeds === 'high') {
        response += `• 60-90 minutes daily of vigorous activity\n• Mental stimulation equally important\n`;
      } else if (breedInfo.exerciseNeeds === 'medium') {
        response += `• 30-60 minutes daily of moderate activity\n• Mix of physical and mental exercise\n`;
      } else {
        response += `• 15-30 minutes daily of gentle activity\n• Focus on mental stimulation\n`;
      }
    }
    
    response += `• Adjust exercise based on age, health, and weather\n`;
    response += `• Provide mental stimulation through training and puzzles\n`;
    response += `• Monitor for signs of overexertion\n\n`;
    
    response += `**Environmental Health:**\n`;
    response += `• Safe, clean living environment\n`;
    response += `• Temperature control appropriate for breed\n`;
    response += `• Access to fresh water at all times\n`;
    response += `• Safe toys and enrichment items\n`;
    response += `• Regular cleaning of food and water bowls\n\n`;
    
    response += `**Signs of Good Health to Monitor:**\n`;
    response += `• Bright, alert demeanor\n`;
    response += `• Good appetite and normal elimination\n`;
    response += `• Healthy coat and skin\n`;
    response += `• Normal breathing and heart rate\n`;
    response += `• Appropriate weight and body condition\n\n`;
    
    response += `**When to Contact Your Veterinarian:**\n`;
    response += `• Changes in eating, drinking, or elimination habits\n`;
    response += `• Behavioral changes or lethargy\n`;
    response += `• Skin or coat problems\n`;
    response += `• Difficulty breathing or coughing\n`;
    response += `• Any concerns about ${pet.name}'s health or behavior`;
    
    return response;
  }

  private generateIntelligentDefault(pet: Pet, message: string, context: any): string {
    const messageHistory = context.messageHistory || [];
    const recentTopics = messageHistory.slice(-3);
    
    // Analyze the question for context
    let response = `I understand you're asking about "${message.substring(0, 100)}${message.length > 100 ? '...' : ''}" regarding ${pet.name}'s health.\n\n`;
    
    // Provide contextual guidance based on message content
    if (message.includes('how') || message.includes('what') || message.includes('why')) {
      response += `While I don't have specific information about this exact topic, I can provide some general guidance:\n\n`;
    }
    
    // Suggest related topics based on pet characteristics
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    
    response += `**For ${pet.name} specifically:**\n`;
    if (breedInfo) {
      response += `• As a ${pet.breed}, consider their typical health concerns: ${breedInfo.healthConcerns.slice(0, 2).join(', ')}\n`;
      response += `• Their ${breedInfo.exerciseNeeds} exercise needs may be relevant\n`;
    }
    if (pet.age) {
      response += `• At ${pet.age} years old, age-appropriate care considerations apply\n`;
    }
    
    response += `\n**I can provide detailed information about:**\n`;
    response += `• Symptoms and when to see a veterinarian\n`;
    response += `• Nutrition and feeding guidelines\n`;
    response += `• Preventive care schedules\n`;
    response += `• ${pet.breed ? `${pet.breed} specific health information` : `${pet.type} health topics`}\n`;
    response += `• Emergency situations and first aid\n`;
    response += `• Medication safety\n`;
    response += `• Behavioral health concerns\n`;
    response += `• Age-appropriate care\n\n`;
    
    response += `**Try asking more specifically:**\n`;
    response += `• "What are signs of illness in ${pet.name}?"\n`;
    response += `• "What should I feed my ${pet.age ? `${pet.age}-year-old ` : ''}${pet.breed || pet.type}?"\n`;
    response += `• "What vaccines does ${pet.name} need?"\n`;
    response += `• "How much exercise should ${pet.name} get?"\n`;
    if (breedInfo) {
      response += `• "What health problems are common in ${pet.breed}s?"\n`;
    }
    
    response += `\n**Important Reminder:** For specific medical concerns about ${pet.name}, always consult with your veterinarian who can perform a physical examination and review their complete health history.\n\n`;
    
    response += `What specific aspect of ${pet.name}'s health would you like to know more about?`;
    
    return response;
  }

  public getSuggestedQuestions(pet: Pet): string[] {
    const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
    
    const suggestions = [
      `What should I feed ${pet.name}?`,
      `How much exercise does ${pet.name} need?`,
      `What vaccines are important for ${pet.name}?`,
      `What are signs of illness I should watch for?`,
      `How often should ${pet.name} see the veterinarian?`,
      `What preventive care does ${pet.name} need?`
    ];

    if (breedInfo) {
      suggestions.push(`What health issues are common in ${pet.breed}s?`);
      suggestions.push(`What special care does a ${pet.breed} need?`);
    }

    if (pet.age) {
      if (pet.age < 1) {
        suggestions.push(`What do I need to know about puppy/kitten care?`);
        suggestions.push(`When should ${pet.name} be spayed/neutered?`);
      } else if (pet.age > 7) {
        suggestions.push(`What senior care does ${pet.name} need?`);
        suggestions.push(`How can I keep my senior pet comfortable?`);
      }
    }

    return suggestions;
  }
}

export const intelligentHealthChatbot = new IntelligentHealthChatbot();