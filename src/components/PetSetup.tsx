import React, { useState } from 'react';
import { Pet } from '../types';
import { Heart, PawPrint, Sparkles, Info, Plus, Trash2 } from 'lucide-react';
import { petTypeConfigs, getBreedInfo } from '../config/petTypes';
import { dogBreeds, catBreeds } from '../config/breeds';
import { aiSuggestions } from '../services/aiSuggestions';

interface PetSetupProps {
  onPetsAdded: (pets: Pet[]) => void;
}

const PetSetup: React.FC<PetSetupProps> = ({ onPetsAdded }) => {
  const [petCount, setPetCount] = useState(1);
  const [pets, setPets] = useState<Partial<Pet>[]>([{
    name: '',
    type: '',
    breed: '',
    age: '',
    weight: '',
    gender: '',
    personality: '',
    favoriteActivity: '',
    hasAllergies: false,
    allergies: []
  }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBreedInfo, setShowBreedInfo] = useState<{ [key: number]: boolean }>({});

  const handlePetCountChange = (count: number) => {
    setPetCount(count);
    const newPets = [...pets];
    
    if (count > pets.length) {
      // Add new empty pet forms
      for (let i = pets.length; i < count; i++) {
        newPets.push({
          name: '',
          type: '',
          breed: '',
          age: '',
          weight: '',
          gender: '',
          personality: '',
          favoriteActivity: '',
          hasAllergies: false,
          allergies: []
        });
      }
    } else {
      // Remove excess pet forms
      newPets.splice(count);
    }
    
    setPets(newPets);
  };

  const updatePet = (index: number, field: string, value: string) => {
    const newPets = [...pets];
    newPets[index] = {
      ...newPets[index],
      [field]: value,
      // Reset breed when pet type changes
      ...(field === 'type' && { breed: '' })
    };
    
    // Reset allergies when pet type changes
    if (field === 'type') {
      newPets[index] = {
        ...newPets[index],
        allergies: []
      };
    }
    
    setPets(newPets);
    if (error) setError(null);
  };

  const removePet = (index: number) => {
    if (pets.length > 1) {
      const newPets = pets.filter((_, i) => i !== index);
      setPets(newPets);
      setPetCount(newPets.length);
    }
  };

  const addPet = () => {
    const newPets = [...pets, {
      name: '',
      type: '',
      breed: '',
      age: '',
      weight: '',
      gender: '',
      personality: '',
      favoriteActivity: '',
      hasAllergies: false,
      allergies: []
    }];
    setPets(newPets);
    setPetCount(newPets.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all pets
    for (let i = 0; i < pets.length; i++) {
      const pet = pets[i];
      if (!pet.name?.trim() || !pet.type) {
        setError(`Please fill in name and type for pet ${i + 1}`);
        return;
      }
      if ((pet.type === 'Dog' || pet.type === 'Cat') && !pet.breed) {
        setError(`Please select a breed for pet ${i + 1} (${pet.name})`);
        return;
      }
    }

    setIsSubmitting(true);
    setError(null);

    const completePets: Pet[] = pets.map((pet, index) => ({
      id: `pet_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
      name: pet.name!.trim(),
      type: pet.type!,
      breed: pet.breed || undefined,
      age: pet.age ? parseInt(pet.age) : undefined,
      weight: pet.weight ? parseFloat(pet.weight) : undefined,
      gender: pet.gender as 'male' | 'female' | undefined,
      personality: pet.personality?.trim() || undefined,
      favoriteActivity: pet.favoriteActivity?.trim() || undefined,
      hasAllergies: pet.hasAllergies || false,
      allergies: pet.allergies || undefined,
    }));

    try {
      onPetsAdded(completePets);
    } catch (err) {
      setError('Failed to add pets. Please try again.');
      setIsSubmitting(false);
    }
  };

  const toggleBreedInfo = (index: number) => {
    setShowBreedInfo(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-4xl w-full transform hover:scale-[1.01] transition-transform duration-300">
        <div className="text-center mb-8">
          <div className="relative">
            <Heart className="w-20 h-20 text-pink-500 mx-auto mb-4 animate-pulse" />
            <Sparkles className="w-6 h-6 text-yellow-400 absolute top-0 right-1/3 animate-bounce" />
            <PawPrint className="w-5 h-5 text-blue-400 absolute bottom-2 left-1/3 animate-bounce delay-300" />
          </div>
          <div className="mb-6">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
              Welcome to PetBond!
            </h1>
            <p className="text-gray-600 text-lg">Let's set up your personalized pet companion experience</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Pet Count Selection */}
          <div className="text-center">
            <label className="block text-lg font-semibold text-gray-700 mb-4">
              How many pets do you have?
            </label>
            <div className="flex justify-center space-x-3 mb-6">
              {[1, 2, 3, 4, 5].map(count => (
                <button
                  key={count}
                  type="button"
                  onClick={() => handlePetCountChange(count)}
                  className={`w-12 h-12 rounded-full border-2 font-bold transition-all duration-200 ${
                    petCount === count
                      ? 'bg-blue-500 text-white border-blue-500 shadow-lg scale-110'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                  }`}
                  disabled={isSubmitting}
                >
                  {count}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handlePetCountChange(Math.min(petCount + 1, 10))}
                className="w-12 h-12 rounded-full border-2 border-gray-300 bg-white text-gray-600 hover:border-blue-400 transition-all duration-200"
                disabled={isSubmitting || petCount >= 10}
              >
                +
              </button>
            </div>
            <p className="text-sm text-gray-500">You can always add more pets later!</p>
          </div>

          {/* Pet Forms */}
          <div className="space-y-8">
            {pets.map((pet, index) => {
              const selectedPetConfig = pet.type ? petTypeConfigs[pet.type] : null;
              const breedOptions = pet.type === 'Dog' ? dogBreeds : pet.type === 'Cat' ? catBreeds : {};
              const selectedBreedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
              const personalityOptions = pet.type ? aiSuggestions.getPersonalityOptions(pet.type, pet.breed || undefined) : [];
              const activityOptions = pet.type ? aiSuggestions.getActivityOptions(pet.type, pet.breed || undefined) : [];
              const allergyOptions = pet.type ? aiSuggestions.getAllergyOptions(pet.type) : [];

              return (
                <div key={index} className="border-2 border-gray-200 rounded-2xl p-6 bg-gradient-to-r from-gray-50 to-blue-50">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-gray-800">
                      Pet #{index + 1}
                      {pet.name && (
                        <span className="text-blue-600"> - {pet.name}</span>
                      )}
                    </h3>
                    {pets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePet(index)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-all duration-200"
                        disabled={isSubmitting}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Pet Name *
                      </label>
                      <input
                        type="text"
                        value={pet.name || ''}
                        onChange={(e) => updatePet(index, 'name', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        placeholder="What's your pet's name?"
                        required
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Pet Type *
                      </label>
                      <select
                        value={pet.type || ''}
                        onChange={(e) => updatePet(index, 'type', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        required
                        disabled={isSubmitting}
                      >
                        <option value="">Choose pet type</option>
                        {Object.entries(petTypeConfigs).map(([type, config]) => (
                          <option key={type} value={type}>
                            {config.emoji} {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(pet.type === 'Dog' || pet.type === 'Cat') && (
                    <div className="mt-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Breed * {pet.type === 'Dog' ? '🐕' : '🐱'}
                      </label>
                      <select
                        value={pet.breed || ''}
                        onChange={(e) => updatePet(index, 'breed', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        required
                        disabled={isSubmitting}
                      >
                        <option value="">Choose breed</option>
                        {Object.keys(breedOptions).map(breed => (
                          <option key={breed} value={breed}>
                            {breed}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedBreedInfo && (
                    <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-bold text-gray-800 flex items-center">
                          <Info className="w-5 h-5 mr-2 text-blue-500" />
                          {selectedBreedInfo.name} Information
                        </h4>
                        <button
                          type="button"
                          onClick={() => toggleBreedInfo(index)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          {showBreedInfo[index] ? 'Hide Details' : 'Show Details'}
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-white rounded-lg">
                          <div className="text-2xl mb-1">🏃</div>
                          <div className="text-xs text-gray-600">Exercise</div>
                          <div className="font-semibold text-sm">
                            {selectedBreedInfo.exerciseNeeds === 'high' ? '60-90 min/day' : 
                             selectedBreedInfo.exerciseNeeds === 'medium' ? '30-60 min/day' : '15-30 min/day'}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-white rounded-lg">
                          <div className="text-2xl mb-1">✂️</div>
                          <div className="text-xs text-gray-600">Grooming</div>
                          <div className="font-semibold text-sm">
                            {selectedBreedInfo.groomingNeeds === 'high' ? 'Daily brushing' : 
                             selectedBreedInfo.groomingNeeds === 'medium' ? '2-3x per week' : 'Weekly'}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-white rounded-lg">
                          <div className="text-2xl mb-1">📏</div>
                          <div className="text-xs text-gray-600">Size</div>
                          <div className="font-semibold text-sm">
                            {selectedBreedInfo.size === 'small' ? '5-25 lbs' : 
                             selectedBreedInfo.size === 'medium' ? '25-60 lbs' : 
                             selectedBreedInfo.size === 'large' ? '60-100 lbs' : '100+ lbs'}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-white rounded-lg">
                          <div className="text-2xl mb-1">⏰</div>
                          <div className="text-xs text-gray-600">Lifespan</div>
                          <div className="font-semibold text-sm">{selectedBreedInfo.lifespan}</div>
                        </div>
                      </div>

                      {showBreedInfo[index] && (
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-semibold text-gray-700 mb-1">Temperament:</h5>
                            <div className="flex flex-wrap gap-2">
                              {selectedBreedInfo.temperament.map((trait: string) => (
                                <span key={trait} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                                  {trait}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h5 className="font-semibold text-gray-700 mb-1">Health Considerations:</h5>
                            <p className="text-sm text-gray-600">{selectedBreedInfo.healthConcerns.slice(0, 2).join(', ')}</p>
                          </div>
                          <div>
                            <h5 className="font-semibold text-gray-700 mb-1">Bonding Tips:</h5>
                            <p className="text-sm text-gray-600">{selectedBreedInfo.bondingTips[0]}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedPetConfig && !selectedBreedInfo && (
                    <div className={`mt-6 p-4 rounded-xl bg-gradient-to-r ${selectedPetConfig.bgGradient} bg-opacity-10 border border-opacity-20`}>
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">{selectedPetConfig.emoji}</span>
                        <span className={`font-semibold ${selectedPetConfig.color}`}>
                          Great choice! {pet.type}s are wonderful companions!
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Age (years)
                      </label>
                      <input
                        type="number"
                        value={pet.age || ''}
                        onChange={(e) => updatePet(index, 'age', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        placeholder="Age"
                        min="0"
                        max="50"
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Weight (lbs)
                      </label>
                      <input
                        type="number"
                        value={pet.weight || ''}
                        onChange={(e) => updatePet(index, 'weight', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        placeholder="Weight"
                        min="0"
                        step="0.1"
                        disabled={isSubmitting}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Gender
                      </label>
                      <select
                        value={pet.gender || ''}
                        onChange={(e) => updatePet(index, 'gender', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        disabled={isSubmitting}
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Personality
                      </label>
                      <select
                        value={pet.personality || ''}
                        onChange={(e) => updatePet(index, 'personality', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        disabled={isSubmitting}
                      >
                        <option value="">Choose personality</option>
                        {personalityOptions.length > 0 ? personalityOptions.map(personality => (
                          <option key={personality} value={personality}>
                            {personality}
                          </option>
                        )) : (
                          <>
                            <option value="Playful & Energetic">Playful & Energetic</option>
                            <option value="Calm & Gentle">Calm & Gentle</option>
                            <option value="Curious & Intelligent">Curious & Intelligent</option>
                            <option value="Affectionate & Cuddly">Affectionate & Cuddly</option>
                            <option value="Independent & Reserved">Independent & Reserved</option>
                            <option value="Social & Outgoing">Social & Outgoing</option>
                            <option value="Protective & Loyal">Protective & Loyal</option>
                            <option value="Mischievous & Fun-loving">Mischievous & Fun-loving</option>
                          </>
                        )}
                        <option value="custom">✏️ Custom (describe below)</option>
                      </select>
                      {pet.personality === 'custom' && (
                        <input
                          type="text"
                          value=""
                          onChange={(e) => updatePet(index, 'personality', e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 mt-2"
                          placeholder="Describe their personality..."
                          disabled={isSubmitting}
                        />
                      )}
                      {pet.personality && pet.personality !== 'custom' && (
                        <p className="text-xs text-gray-500 mt-1">
                          {aiSuggestions.getPersonalityDescription(pet.personality)}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Favorite Activity
                      </label>
                      <select
                        value={pet.favoriteActivity || ''}
                        onChange={(e) => updatePet(index, 'favoriteActivity', e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                        disabled={isSubmitting}
                      >
                        <option value="">Choose favorite activity</option>
                        {activityOptions.length > 0 ? activityOptions.map(activity => (
                          <option key={activity} value={activity}>
                            {activity}
                          </option>
                        )) : (
                          <>
                            {pet.type === 'Dog' && (
                              <>
                                <option value="Playing fetch">Playing fetch</option>
                                <option value="Going for walks">Going for walks</option>
                                <option value="Learning new tricks">Learning new tricks</option>
                                <option value="Swimming">Swimming</option>
                                <option value="Playing tug-of-war">Playing tug-of-war</option>
                                <option value="Meeting other pets">Meeting other pets</option>
                                <option value="Car rides">Car rides</option>
                                <option value="Getting belly rubs">Getting belly rubs</option>
                              </>
                            )}
                            {pet.type === 'Cat' && (
                              <>
                                <option value="Chasing laser pointers">Chasing laser pointers</option>
                                <option value="Playing with feather toys">Playing with feather toys</option>
                                <option value="Sunbathing by the window">Sunbathing by the window</option>
                                <option value="Hunting toy mice">Hunting toy mice</option>
                                <option value="Climbing cat trees">Climbing cat trees</option>
                                <option value="Playing with catnip">Playing with catnip</option>
                                <option value="Cuddling on the couch">Cuddling on the couch</option>
                                <option value="Getting belly rubs">Getting belly rubs</option>
                              </>
                            )}
                            {(pet.type === 'Dog' || pet.type === 'Cat') && (
                              <>
                                <option value="Cuddling on the couch">Cuddling on the couch</option>
                                <option value="Exploring the backyard">Exploring the backyard</option>
                                <option value="Playing hide and seek">Playing hide and seek</option>
                                <option value="Grooming sessions">Grooming sessions</option>
                                <option value="Puzzle toy challenges">Puzzle toy challenges</option>
                                <option value="Napping in cozy spots">Napping in cozy spots</option>
                              </>
                            )}
                          </>
                        )}
                        <option value="custom">✏️ Custom (describe below)</option>
                      </select>
                      {pet.favoriteActivity === 'custom' && (
                        <input
                          type="text"
                          value=""
                          onChange={(e) => updatePet(index, 'favoriteActivity', e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 mt-2"
                          placeholder="Describe their favorite activity..."
                          disabled={isSubmitting}
                        />
                      )}
                      {pet.favoriteActivity && pet.favoriteActivity !== 'custom' && (
                        <p className="text-xs text-gray-500 mt-1">
                          {aiSuggestions.getActivityDescription(pet.favoriteActivity)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Allergy Section */}
                  <div className="mt-6 p-4 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl border border-red-200">
                    <h4 className="font-semibold text-red-800 mb-3 flex items-center">
                      🚨 Allergy Information
                    </h4>
                    
                    <div className="mb-4">
                      <label className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pet.hasAllergies || false}
                          onChange={(e) => updatePet(index, 'hasAllergies', e.target.checked)}
                          className="rounded border-red-300 text-red-600 focus:ring-red-500"
                          disabled={isSubmitting}
                        />
                        <span className="text-sm font-medium text-red-800">
                          {pet.name || 'This pet'} has known allergies
                        </span>
                      </label>
                    </div>

                    {pet.hasAllergies && (
                      <div>
                        <label className="block text-sm font-semibold text-red-700 mb-2">
                          Select Known Allergies (check all that apply)
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                          {allergyOptions.length > 0 ? allergyOptions.map(allergy => (
                            <label key={allergy} className="flex items-center space-x-2 cursor-pointer text-sm">
                              <input
                                type="checkbox"
                                checked={(pet.allergies || []).includes(allergy)}
                                onChange={(e) => {
                                  const currentAllergies = pet.allergies || [];
                                  const newAllergies = e.target.checked
                                    ? [...currentAllergies, allergy]
                                    : currentAllergies.filter(a => a !== allergy);
                                  updatePet(index, 'allergies', newAllergies);
                                }}
                                className="rounded border-red-300 text-red-600 focus:ring-red-500"
                                disabled={isSubmitting}
                              />
                              <span className="text-red-700">{allergy}</span>
                            </label>
                          )) : (
                            <>
                              {pet.type === 'Dog' && (
                                <>
                                  {['Chicken', 'Beef', 'Dairy', 'Wheat', 'Corn', 'Soy', 'Eggs', 'Pollen', 'Dust mites', 'Mold', 'Grass', 'Flea saliva', 'Certain shampoos', 'Cleaning products', 'Perfumes', 'Cigarette smoke'].map(allergy => (
                                    <label key={allergy} className="flex items-center space-x-2 cursor-pointer text-sm">
                                      <input
                                        type="checkbox"
                                        checked={(pet.allergies || []).includes(allergy)}
                                        onChange={(e) => {
                                          const currentAllergies = pet.allergies || [];
                                          const newAllergies = e.target.checked
                                            ? [...currentAllergies, allergy]
                                            : currentAllergies.filter(a => a !== allergy);
                                          updatePet(index, 'allergies', newAllergies);
                                        }}
                                        className="rounded border-red-300 text-red-600 focus:ring-red-500"
                                        disabled={isSubmitting}
                                      />
                                      <span className="text-red-700">{allergy}</span>
                                    </label>
                                  ))}
                                </>
                              )}
                              {pet.type === 'Cat' && (
                                <>
                                  {['Chicken', 'Fish', 'Beef', 'Dairy', 'Wheat', 'Corn', 'Pollen', 'Dust mites', 'Mold', 'Grass', 'Flea saliva', 'Litter dust', 'Cleaning products', 'Perfumes', 'Cigarette smoke', 'Certain fabrics', 'Plastic food bowls'].map(allergy => (
                                    <label key={allergy} className="flex items-center space-x-2 cursor-pointer text-sm">
                                      <input
                                        type="checkbox"
                                        checked={(pet.allergies || []).includes(allergy)}
                                        onChange={(e) => {
                                          const currentAllergies = pet.allergies || [];
                                          const newAllergies = e.target.checked
                                            ? [...currentAllergies, allergy]
                                            : currentAllergies.filter(a => a !== allergy);
                                          updatePet(index, 'allergies', newAllergies);
                                        }}
                                        className="rounded border-red-300 text-red-600 focus:ring-red-500"
                                        disabled={isSubmitting}
                                      />
                                      <span className="text-red-700">{allergy}</span>
                                    </label>
                                  ))}
                                </>
                              )}
                              {!['Dog', 'Cat'].includes(pet.type) && (
                                <>
                                  {['Dust', 'Mold', 'Certain foods', 'Environmental allergens', 'Cleaning products', 'Perfumes', 'Cigarette smoke'].map(allergy => (
                                    <label key={allergy} className="flex items-center space-x-2 cursor-pointer text-sm">
                                      <input
                                        type="checkbox"
                                        checked={(pet.allergies || []).includes(allergy)}
                                        onChange={(e) => {
                                          const currentAllergies = pet.allergies || [];
                                          const newAllergies = e.target.checked
                                            ? [...currentAllergies, allergy]
                                            : currentAllergies.filter(a => a !== allergy);
                                          updatePet(index, 'allergies', newAllergies);
                                        }}
                                        className="rounded border-red-300 text-red-600 focus:ring-red-500"
                                        disabled={isSubmitting}
                                      />
                                      <span className="text-red-700">{allergy}</span>
                                    </label>
                                  ))}
                                </>
                              )}
                            </>
                          )}
                        </div>
                        {(pet.allergies || []).length > 0 && (
                          <div className="mt-3 p-3 bg-white rounded-lg">
                            <p className="text-xs text-red-600 font-medium mb-1">Selected allergies:</p>
                            <div className="flex flex-wrap gap-1">
                              {(pet.allergies || []).map(allergy => (
                                <span key={allergy} className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">
                                  {allergy}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-3 text-xs text-red-600">
                      💡 Allergy information helps us provide better health recommendations and emergency guidance.
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Another Pet Button */}
          {pets.length < 10 && (
            <div className="text-center">
              <button
                type="button"
                onClick={addPet}
                className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 transform hover:scale-105 mx-auto"
                disabled={isSubmitting}
              >
                <Plus className="w-5 h-5" />
                <span>Add Another Pet</span>
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || pets.some(pet => !pet.name?.trim() || !pet.type || ((pet.type === 'Dog' || pet.type === 'Cat') && !pet.breed))}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creating your personalized pet profiles...</span>
              </div>
            ) : (
              <>Add {pets.filter(p => p.name?.trim()).length > 0 ? `${pets.filter(p => p.name?.trim()).length} Pet${pets.filter(p => p.name?.trim()).length > 1 ? 's' : ''}` : 'Pets'} to My Family! 🐾</>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>✨ Get ready for breed-specific health tips, bonding activities, and personalized care for all your pets!</p>
          <p className="mt-1">🔒 All data is saved locally in your browser</p>
        </div>
      </div>
    </div>
  );
};

export default PetSetup;