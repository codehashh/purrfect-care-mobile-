import React, { useState } from 'react';
import { Heart, Play, Clock, Star, Zap, Brain, CheckCircle, RotateCcw, Filter, Search, Award, Target, Sparkles, RefreshCw } from 'lucide-react';
import { Pet, BondingActivity } from '../types';
import { petTypeConfigs, getBreedInfo } from '../config/petTypes';
import { aiActivityGenerator } from '../services/aiActivityGenerator';

interface BondingActivitiesProps {
  pets: Pet[];
}

const BondingActivities: React.FC<BondingActivitiesProps> = ({ pets }) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCompleted, setShowCompleted] = useState(true);
  const [aiActivities, setAiActivities] = useState<BondingActivity[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate AI activities when pet is selected
  React.useEffect(() => {
    if (selectedPet) {
      generateAIActivities();
    }
  }, [selectedPet]);

  const generateAIActivities = async () => {
    if (!selectedPet) return;
    
    setIsGenerating(true);
    
    // Simulate AI thinking time for better UX
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
      const newActivities = aiActivityGenerator.generateMultipleActivities(selectedPet, 8);
      setAiActivities(newActivities);
    } catch (error) {
      console.error('Error generating AI activities:', error);
      // Fallback to basic activities if AI generation fails
      setAiActivities([]);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateDailyRoutine = async () => {
    if (!selectedPet) return;
    
    setIsGenerating(true);
    
    try {
      const routine = aiActivityGenerator.generateDailyRoutine(selectedPet);
      setAiActivities(routine);
      
      // Show success message
      const successDiv = document.createElement('div');
      successDiv.className = 'fixed top-4 right-4 bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successDiv.textContent = `✨ Daily routine generated for ${selectedPet.name}!`;
      document.body.appendChild(successDiv);
      setTimeout(() => document.body.removeChild(successDiv), 3000);
    } catch (error) {
      console.error('Error generating daily routine:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getDifficultyColor = (difficulty: BondingActivity['difficulty']) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: BondingActivity['category']) => {
    switch (category) {
      case 'training': return <Brain className="w-5 h-5" />;
      case 'play': return <Play className="w-5 h-5" />;
      case 'exercise': return <Zap className="w-5 h-5" />;
      case 'relaxation': return <Heart className="w-5 h-5" />;
      case 'mental': return <Brain className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: BondingActivity['category']) => {
    switch (category) {
      case 'training': return 'text-blue-600';
      case 'play': return 'text-green-600';
      case 'exercise': return 'text-orange-600';
      case 'relaxation': return 'text-purple-600';
      case 'mental': return 'text-indigo-600';
      default: return 'text-gray-600';
    }
  };

  const toggleActivityCompletion = (activityId: string) => {
    const newCompleted = new Set(completedActivities);
    const wasCompleted = newCompleted.has(activityId);
    
    if (newCompleted.has(activityId)) {
      newCompleted.delete(activityId);
    } else {
      newCompleted.add(activityId);
    }
    setCompletedActivities(newCompleted);
    
    // Save to localStorage for persistence
    if (selectedPet) {
      localStorage.setItem(`completed_activities_${selectedPet.id}`, JSON.stringify([...newCompleted]));
    }
    
    // Show feedback message
    const message = wasCompleted ? 'Activity marked as incomplete' : 'Great job! Activity completed! 🎉';
    const bgColor = wasCompleted ? 'bg-orange-500' : 'bg-green-500';
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50`;
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    setTimeout(() => document.body.removeChild(messageDiv), 2000);
    
    // Celebration effect for completion
    if (!wasCompleted) {
      createCelebration();
    }
  };

  const createCelebration = () => {
    const emojis = ['🎉', '🎊', '⭐', '🌟', '💫', '✨'];
    for (let i = 0; i < 20; i++) {
      const emoji = document.createElement('div');
      emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      emoji.style.position = 'fixed';
      emoji.style.left = Math.random() * 100 + 'vw';
      emoji.style.top = '-20px';
      emoji.style.fontSize = '24px';
      emoji.style.pointerEvents = 'none';
      emoji.style.zIndex = '9999';
      emoji.style.animation = `celebrationFall ${2 + Math.random() * 2}s ease-out forwards`;
      document.body.appendChild(emoji);
      setTimeout(() => document.body.removeChild(emoji), 4000);
    }
  };

  // Add CSS for celebration animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes celebrationFall {
        0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Load completed activities from localStorage
  React.useEffect(() => {
    if (selectedPet) {
      const saved = localStorage.getItem(`completed_activities_${selectedPet.id}`);
      if (saved) {
        setCompletedActivities(new Set(JSON.parse(saved)));
      } else {
        setCompletedActivities(new Set());
      }
    }
  }, [selectedPet]);

  const resetProgress = () => {
    if (window.confirm('Are you sure you want to reset all activity progress? This cannot be undone.')) {
      setCompletedActivities(new Set());
      if (selectedPet) {
        localStorage.removeItem(`completed_activities_${selectedPet.id}`);
      }
    }
  };
  
  if (pets.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="text-center py-16 text-gray-500">
          <Heart className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-xl font-semibold mb-2">No pets added yet!</h3>
          <p className="text-gray-400">Add a pet to discover bonding activities.</p>
        </div>
      </div>
    );
  }

  const breedInfo = selectedPet?.breed ? getBreedInfo(selectedPet.type, selectedPet.breed) : null;
  const petConfig = selectedPet ? petTypeConfigs[selectedPet.type] : null;

  const allActivities = aiActivities;

  // Filter activities based on search and filters
  const filteredActivities = allActivities.filter(activity => {
    const matchesSearch = searchTerm === '' || 
      activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'all' || activity.category === filterCategory;
    const matchesDifficulty = filterDifficulty === 'all' || activity.difficulty === filterDifficulty;
    const matchesCompleted = showCompleted || !completedActivities.has(activity.id);
    
    return matchesSearch && matchesCategory && matchesDifficulty && matchesCompleted;
  });

  const categories = ['all', 'training', 'play', 'exercise', 'relaxation', 'mental'];
  const difficulties = ['all', 'easy', 'medium', 'hard'];
  
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Heart className="w-8 h-8 text-pink-500" />
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Bonding Activities</h2>
            <p className="text-gray-600">Strengthen your connection through personalized activities</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={generateAIActivities}
            disabled={isGenerating}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 transition-colors disabled:opacity-50"
            title="Generate new AI activities"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">
              {isGenerating ? 'Generating...' : 'New Activities'}
            </span>
          </button>
          <button
            onClick={generateDailyRoutine}
            disabled={isGenerating}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg hover:from-blue-600 hover:to-cyan-700 transition-colors disabled:opacity-50"
            title="Generate daily routine"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Daily Routine</span>
          </button>
          {pets.length > 1 && (
            <select
              value={selectedPet?.id || ''}
              onChange={(e) => setSelectedPet(pets.find(p => p.id === e.target.value) || null)}
              className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            >
              {pets.map(pet => {
                const config = petTypeConfigs[pet.type];
                return (
                  <option key={pet.id} value={pet.id}>
                    {config?.emoji} {pet.name} {pet.breed ? `(${pet.breed})` : ''}
                  </option>
                );
              })}
            </select>
          )}
          <button
            onClick={resetProgress}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            title="Reset all progress"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search activities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          >
            {difficulties.map(difficulty => (
              <option key={difficulty} value={difficulty}>
                {difficulty === 'all' ? 'All Levels' : difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center space-x-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
            />
            <span className="text-sm text-gray-700">Show completed activities</span>
          </label>
          <div className="text-sm text-gray-500">
            Showing {filteredActivities.length} of {allActivities.length} activities
          </div>
        </div>
      </div>
      
      {selectedPet && breedInfo && (
        <div className={`bg-gradient-to-r ${petConfig?.bgGradient} bg-opacity-10 rounded-xl p-6 mb-6 border border-opacity-20`}>
          <div className="flex items-center space-x-3 mb-4">
            <span className="text-3xl">{petConfig?.emoji}</span>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{selectedPet.name} - {breedInfo.name}</h3>
              <p className="text-gray-600">Breed-specific bonding recommendations</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-white rounded-lg">
              <div className="text-2xl mb-1">🎯</div>
              <div className="text-xs text-gray-600">Trainability</div>
              <div className="font-semibold capitalize text-sm">{breedInfo.trainability}</div>
            </div>
            <div className="text-center p-3 bg-white rounded-lg">
              <div className="text-2xl mb-1">⚡</div>
              <div className="text-xs text-gray-600">Energy Level</div>
              <div className="font-semibold capitalize text-sm">{breedInfo.exerciseNeeds}</div>
            </div>
            <div className="text-center p-3 bg-white rounded-lg">
              <div className="text-2xl mb-1">🧠</div>
              <div className="text-xs text-gray-600">Mental Needs</div>
              <div className="font-semibold text-sm">
                {breedInfo.exerciseNeeds === 'high' ? 'High' : breedInfo.exerciseNeeds === 'medium' ? 'Medium' : 'Low'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Generation Status */}
      {isGenerating && (
        <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <div>
              <h3 className="font-semibold text-purple-800">AI is creating personalized activities...</h3>
              <p className="text-sm text-purple-700">
                Analyzing {selectedPet?.name}'s breed characteristics, age, and personality to generate the perfect bonding activities.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredActivities.map((activity) => {
          const isCompleted = completedActivities.has(activity.id);
          
          return (
            <div
              key={activity.id}
              className={`rounded-xl p-6 border-2 transition-all duration-300 hover:shadow-lg transform hover:scale-105 ${
                activity.breedSpecific 
                  ? 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200' 
                  : 'bg-gray-50 border-gray-200'
              } ${isCompleted ? 'ring-2 ring-green-400 bg-green-50 border-green-300' : ''}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full shadow-sm ${
                    isCompleted ? 'bg-green-100 text-green-600' : `bg-white ${getCategoryColor(activity.category)}`
                  }`}>
                    {getCategoryIcon(activity.category)}
                  </div>
                  <div>
                    <h3 className={`font-bold text-lg ${isCompleted ? 'text-green-800 line-through' : 'text-gray-800'}`}>
                      {activity.title}
                    </h3>
                    <div className="flex items-center space-x-2 mt-1">
                      {activity.breedSpecific && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          AI-Generated
                        </span>
                      )}
                      {activity.id.startsWith('ai_') && (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full flex items-center space-x-1">
                          <Sparkles className="w-3 h-3" />
                          <span>Personalized</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => toggleActivityCompletion(activity.id)}
                  className={`p-2 rounded-full transition-all duration-200 transform hover:scale-110 ${
                    isCompleted 
                      ? 'bg-green-500 text-white shadow-lg' 
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                  title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
                >
                  {isCompleted ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Target className="w-4 h-4" />
                  )}
                </button>
              </div>
              
              <p className={`leading-relaxed mb-4 ${isCompleted ? 'text-green-700' : 'text-gray-700'}`}>
                {activity.description}
              </p>
              
              <div className="flex items-center justify-between text-sm">
                <div className={`flex items-center space-x-2 ${isCompleted ? 'text-green-600' : 'text-gray-600'}`}>
                  <Clock className="w-4 h-4" />
                  <span>{activity.duration}</span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(activity.difficulty)}`}>
                  {activity.difficulty}
                </span>
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className={`text-xs capitalize px-2 py-1 rounded-full ${
                    isCompleted ? 'text-green-600 bg-green-100' : 'text-gray-500 bg-gray-100'
                  }`}>
                    {activity.category}
                  </span>
                  {isCompleted && (
                    <span className="text-xs text-green-600 font-medium flex items-center space-x-1">
                      <Award className="w-3 h-3" />
                      <span>Completed!</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredActivities.length === 0 && allActivities.length > 0 && (
        <div className="text-center py-16 text-gray-500">
          <Filter className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-xl font-semibold mb-2">No activities match your filters</h3>
          <p className="text-gray-400 mb-4">Try adjusting your search terms or filters to see more activities.</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setFilterCategory('all');
              setFilterDifficulty('all');
              setShowCompleted(true);
            }}
            className="bg-pink-500 text-white px-6 py-2 rounded-lg hover:bg-pink-600 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {allActivities.length === 0 && !isGenerating && (
        <div className="text-center py-16 text-gray-500">
          <Sparkles className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-xl font-semibold mb-2">Ready to generate personalized activities!</h3>
          <p className="text-gray-400 mb-6">Click "New Activities" to let AI create personalized bonding activities for {selectedPet?.name}.</p>
          <button
            onClick={generateAIActivities}
            className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-pink-700 transition-colors"
          >
            Generate AI Activities
          </button>
        </div>
      )}

      <div className="mt-8 p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200">
        <div className="flex items-center space-x-2 mb-2">
          <Heart className="w-5 h-5 text-pink-500" />
          <h3 className="font-semibold text-gray-800">Bonding Progress</h3>
        </div>
        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
          <span>Completed: {completedActivities.size}</span>
          <span>•</span>
          <span>Total: {allActivities.length}</span>
          <span>•</span>
          <span>Progress: {allActivities.length > 0 ? Math.round((completedActivities.size / allActivities.length) * 100) : 0}%</span>
        </div>
        <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-pink-500 to-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${allActivities.length > 0 ? (completedActivities.size / allActivities.length) * 100 : 0}%` }}
          ></div>
        </div>
        {completedActivities.size > 0 && (
          <div className="mt-3 text-xs text-gray-600">
            🎉 Great job! You've completed {completedActivities.size} bonding {completedActivities.size === 1 ? 'activity' : 'activities'} with {selectedPet?.name}!
          </div>
        )}
      </div>
    </div>
  );
};

export default BondingActivities;