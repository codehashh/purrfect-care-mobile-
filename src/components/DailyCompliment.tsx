import React, { useState, useEffect } from 'react';
import { Heart, RefreshCw, Sparkles, Volume2, Info } from 'lucide-react';
import { getRandomCompliment, getPetSound, petTypeConfigs, getBreedInfo } from '../config/petTypes';
import { Pet } from '../types';

interface DailyComplimentProps {
  pets: Pet[];
}

const DailyCompliment: React.FC<DailyComplimentProps> = ({ pets }) => {
  const [compliment, setCompliment] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [showSound, setShowSound] = useState(false);
  const [showBreedInfo, setShowBreedInfo] = useState(false);
  const [likedCompliments, setLikedCompliments] = useState<Set<string>>(new Set());

  // Simple storage functions
  const getTodaysCompliment = (): string | null => {
    const today = new Date().toDateString();
    const lastCompliment = localStorage.getItem('petbond_lastComplimentDate');
    
    if (lastCompliment !== today) {
      localStorage.removeItem('petbond_todaysCompliment');
      return null;
    }
    
    return localStorage.getItem('petbond_todaysCompliment');
  };

  const setTodaysCompliment = (compliment: string): void => {
    const today = new Date().toDateString();
    localStorage.setItem('petbond_todaysCompliment', compliment);
    localStorage.setItem('petbond_lastComplimentDate', today);
  };

  // Load liked compliments from localStorage
  useEffect(() => {
    const liked = JSON.parse(localStorage.getItem('liked_compliments') || '[]');
    setLikedCompliments(new Set(liked));
  }, []);

  useEffect(() => {
    loadTodaysCompliment();
  }, [pets]);

  const loadTodaysCompliment = () => {
    if (pets.length === 0) return;
    
    let todaysCompliment = getTodaysCompliment();
    let pet = pets[0]; // Default to first pet
    
    if (!todaysCompliment) {
      // Select random pet for today's compliment
      pet = pets[Math.floor(Math.random() * pets.length)];
      todaysCompliment = getRandomCompliment(pet.type, pet.breed);
      setTodaysCompliment(todaysCompliment);
    }
    
    setCompliment(todaysCompliment);
    setSelectedPet(pet);
  };

  const generateNew = async () => {
    if (pets.length === 0) return;
    
    setLoading(true);
    
    // Add a nice loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const randomPet = pets[Math.floor(Math.random() * pets.length)];
    const newCompliment = getRandomCompliment(randomPet.type, randomPet.breed);
    
    setCompliment(newCompliment);
    setSelectedPet(randomPet);
    setTodaysCompliment(newCompliment);
    setLoading(false);
  };

  const playSound = () => {
    if (!selectedPet) return;
    
    setShowSound(true);
    setTimeout(() => setShowSound(false), 2000);
    
    // In a real app, you could play actual sounds here
    const sound = getPetSound(selectedPet.type);
    console.log(`🔊 ${selectedPet.name} says: ${sound}`);
  };

  const toggleLike = () => {
    const newLiked = new Set(likedCompliments);
    const complimentKey = `${selectedPet?.id}_${new Date().toDateString()}`;
    
    if (newLiked.has(complimentKey)) {
      newLiked.delete(complimentKey);
    } else {
      newLiked.add(complimentKey);
    }
    
    setLikedCompliments(newLiked);
    localStorage.setItem('liked_compliments', JSON.stringify([...newLiked]));
    
    // Show heart animation
    if (newLiked.has(complimentKey)) {
      const heartDiv = document.createElement('div');
      heartDiv.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl z-50 pointer-events-none';
      heartDiv.textContent = '💖';
      heartDiv.style.animation = 'heartBounce 0.6s ease-out forwards';
      document.body.appendChild(heartDiv);
      setTimeout(() => document.body.removeChild(heartDiv), 600);
    }
  };

  // Add CSS for heart bounce animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes heartBounce {
        0% { transform: translate(-50%, -50%) scale(0); }
        50% { transform: translate(-50%, -50%) scale(1.3); }
        100% { transform: translate(-50%, -50%) scale(1); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  if (pets.length === 0) {
    return (
      <div className="bg-gradient-to-r from-gray-400 to-gray-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="text-center">
          <Heart className="w-12 h-12 text-white mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-bold mb-2">Daily Love Note</h2>
          <p className="text-white/80">Add a pet to receive personalized daily compliments!</p>
        </div>
      </div>
    );
  }

  const petConfig = selectedPet ? petTypeConfigs[selectedPet.type] : null;
  const breedInfo = selectedPet?.breed ? getBreedInfo(selectedPet.type, selectedPet.breed) : null;
  const complimentKey = selectedPet ? `${selectedPet.id}_${new Date().toDateString()}` : '';
  const isLiked = likedCompliments.has(complimentKey);

  return (
    <div className={`bg-gradient-to-r ${petConfig?.bgGradient || 'from-pink-500 via-purple-500 to-blue-500'} rounded-2xl p-6 text-white shadow-xl relative overflow-hidden`}>
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <Sparkles className="absolute top-4 right-4 w-6 h-6 text-white/30 animate-pulse" />
        <Heart className="absolute bottom-4 left-4 w-4 h-4 text-white/20 animate-bounce delay-500" />
        <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-white/20 rounded-full animate-ping delay-1000"></div>
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Heart className="w-7 h-7 text-pink-200 animate-pulse" />
              <div>
                <h2 className="text-2xl font-bold">Daily Love Note</h2>
                {selectedPet && (
                  <div className="flex items-center space-x-2 text-white/80 text-sm">
                    <span>{petConfig?.emoji}</span>
                    <span>For {selectedPet.name}</span>
                    {selectedPet.breed && (
                      <>
                        <span>•</span>
                        <span>{selectedPet.breed}</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {breedInfo && (
              <button
                onClick={() => setShowBreedInfo(!showBreedInfo)}
                className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-all duration-200 transform hover:scale-110"
                title="Breed information"
              >
                <Info className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={toggleLike}
              className={`p-2 rounded-full transition-all duration-200 transform hover:scale-110 ${
                isLiked ? 'bg-pink-500 text-white' : 'bg-white/20 hover:bg-white/30'
              }`}
              title={isLiked ? 'Unlike this compliment' : 'Like this compliment'}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
            {selectedPet && (
              <button
                onClick={playSound}
                className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-all duration-200 transform hover:scale-110"
                title={`Hear from ${selectedPet.name}`}
              >
                <Volume2 className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={generateNew}
              disabled={loading}
              className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-all duration-200 transform hover:scale-110 disabled:opacity-50"
              title="Get new compliment"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        
        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-6 mb-4 border border-white/20">
          {isLiked && (
            <div className="flex items-center space-x-2 mb-3 text-pink-200">
              <Heart className="w-4 h-4 fill-current" />
              <span className="text-sm">You loved this compliment!</span>
            </div>
          )}
          <p className="text-xl leading-relaxed font-medium">
            {compliment}
          </p>
        </div>

        {showBreedInfo && breedInfo && (
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-4 border border-white/30">
            <h3 className="font-semibold mb-2">Today's {breedInfo.name} Tip:</h3>
            <p className="text-sm mb-2">{breedInfo.bondingTips[0]}</p>
            <div className="flex items-center space-x-4 text-xs">
              <span>Exercise: {breedInfo.exerciseNeeds}</span>
              <span>•</span>
              <span>Size: {breedInfo.size}</span>
              <span>•</span>
              <span>Grooming: {breedInfo.groomingNeeds}</span>
            </div>
          </div>
        )}

        {showSound && selectedPet && (
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 mb-4 border border-white/30">
            <p className="text-center text-lg">
              {getPetSound(selectedPet.type)}
            </p>
          </div>
        )}
        
        <div className="flex items-center justify-between text-sm text-white/70">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4" />
            <span>Your personalized daily dose of pet love</span>
          </div>
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

export default DailyCompliment;