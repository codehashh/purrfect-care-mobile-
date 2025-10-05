import React, { useState } from 'react';
import { Heart, AlertTriangle, Info, Clock, Stethoscope, MessageCircle, Bot, Sparkles, BarChart3 } from 'lucide-react';
import { Pet, HealthTip } from '../types';
import { getBreedSpecificHealthTips, petTypeConfigs, getBreedInfo } from '../config/petTypes';
import HealthChatbot from './HealthChatbot';
import ChatHistory from './ChatHistory';
import HealthInsights from './HealthInsights';

interface HealthTipsProps {
  pets: Pet[];
}

const HealthTips: React.FC<HealthTipsProps> = ({ pets }) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [chatbotMinimized, setChatbotMinimized] = useState(false);
  const [activeTab, setActiveTab] = useState<'tips' | 'chat' | 'insights'>('chat');
  const [bookmarkedTips, setBookmarkedTips] = useState<Set<string>>(new Set());
  const [completedTips, setCompletedTips] = useState<Set<string>>(new Set());

  // Load bookmarked and completed tips from localStorage
  React.useEffect(() => {
    if (selectedPet) {
      const bookmarked = JSON.parse(localStorage.getItem(`bookmarked_tips_${selectedPet.id}`) || '[]');
      const completed = JSON.parse(localStorage.getItem(`completed_tips_${selectedPet.id}`) || '[]');
      setBookmarkedTips(new Set(bookmarked));
      setCompletedTips(new Set(completed));
    }
  }, [selectedPet]);

  const toggleBookmark = (tipId: string) => {
    if (!selectedPet) return;
    
    const newBookmarked = new Set(bookmarkedTips);
    if (newBookmarked.has(tipId)) {
      newBookmarked.delete(tipId);
    } else {
      newBookmarked.add(tipId);
    }
    setBookmarkedTips(newBookmarked);
    localStorage.setItem(`bookmarked_tips_${selectedPet.id}`, JSON.stringify([...newBookmarked]));
    
    const message = newBookmarked.has(tipId) ? 'Tip bookmarked! 📌' : 'Bookmark removed';
    showNotification(message, newBookmarked.has(tipId) ? 'bg-blue-500' : 'bg-gray-500');
  };

  const toggleCompleted = (tipId: string) => {
    if (!selectedPet) return;
    
    const newCompleted = new Set(completedTips);
    if (newCompleted.has(tipId)) {
      newCompleted.delete(tipId);
    } else {
      newCompleted.add(tipId);
    }
    setCompletedTips(newCompleted);
    localStorage.setItem(`completed_tips_${selectedPet.id}`, JSON.stringify([...newCompleted]));
    
    const message = newCompleted.has(tipId) ? 'Great! Tip completed! ✅' : 'Tip marked as incomplete';
    showNotification(message, newCompleted.has(tipId) ? 'bg-green-500' : 'bg-orange-500');
  };

  const showNotification = (message: string, bgColor: string) => {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => document.body.removeChild(notification), 2000);
  };

  const getUrgencyColor = (urgency: HealthTip['urgency']) => {
    switch (urgency) {
      case 'high': return 'bg-red-100 border-red-300 text-red-800';
      case 'medium': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      default: return 'bg-green-100 border-green-300 text-green-800';
    }
  };

  const getUrgencyIcon = (urgency: HealthTip['urgency']) => {
    switch (urgency) {
      case 'high': return <AlertTriangle className="w-5 h-5" />;
      case 'medium': return <Clock className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  const getCategoryIcon = (category: HealthTip['category']) => {
    switch (category) {
      case 'nutrition': return '🍽️';
      case 'exercise': return '🏃';
      case 'grooming': return '✂️';
      case 'medical': return '🏥';
      case 'mental': return '🧠';
      default: return '💡';
    }
  };

  if (pets.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="text-center py-16 text-gray-500">
          <Stethoscope className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-xl font-semibold mb-2">No pets added yet!</h3>
          <p className="text-gray-400">Add a pet to receive personalized health tips.</p>
        </div>
      </div>
    );
  }

  const breedSpecificTips = selectedPet ? getBreedSpecificHealthTips(selectedPet.type, selectedPet.breed) : [];
  const breedInfo = selectedPet?.breed ? getBreedInfo(selectedPet.type, selectedPet.breed) : null;
  const petConfig = selectedPet ? petTypeConfigs[selectedPet.type] : null;

  const generalTips: HealthTip[] = [
    {
      id: 'general-1',
      title: 'Regular Vet Checkups',
      description: 'Schedule annual wellness exams to catch health issues early and keep vaccinations up to date.',
      category: 'medical',
      breedSpecific: false,
      urgency: 'high'
    },
    {
      id: 'general-2',
      title: 'Proper Nutrition',
      description: 'Feed high-quality food appropriate for your pet\'s age, size, and activity level.',
      category: 'nutrition',
      breedSpecific: false,
      urgency: 'medium'
    },
    {
      id: 'general-3',
      title: 'Mental Stimulation',
      description: 'Provide puzzle toys and interactive games to keep your pet mentally engaged and prevent boredom.',
      category: 'mental',
      breedSpecific: false,
      urgency: 'low'
    }
  ];

  const allTips = [...breedSpecificTips, ...generalTips];

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      {/* Tab Navigation */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('tips')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeTab === 'tips'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Quick Tips
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeTab === 'chat'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            AI Health Assistant
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeTab === 'insights'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Health Insights
          </button>
        </div>
        
        {selectedPet && (
          <button
            onClick={() => setChatbotOpen(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Bot className="w-5 h-5" />
            <span>Open AI Assistant</span>
            <Sparkles className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'tips' && (
        <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Stethoscope className="w-8 h-8 text-green-500" />
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Health & Wellness Tips</h2>
            <p className="text-gray-600">Personalized care advice for your companion</p>
          </div>
        </div>
        
        {pets.length > 1 && (
          <select
            value={selectedPet?.id || ''}
            onChange={(e) => setSelectedPet(pets.find(p => p.id === e.target.value) || null)}
            className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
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
      </div>

      {/* AI Health Assistant Promotion Banner */}
      {selectedPet && !chatbotOpen && (
        <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Bot className="w-8 h-8 text-green-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h3 className="font-semibold text-green-800">AI Health Assistant Available!</h3>
                <p className="text-sm text-green-700">
                  Get instant, personalized health advice for {selectedPet.name}. Ask about nutrition, symptoms, breed-specific care, and more!
                </p>
              </div>
            </div>
            <button
              onClick={() => setChatbotOpen(true)}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat Now</span>
            </button>
          </div>
        </div>
      )}

      {selectedPet && breedInfo && (
        <div className={`bg-gradient-to-r ${petConfig?.bgGradient} bg-opacity-10 rounded-xl p-6 mb-6 border border-opacity-20`}>
          <div className="flex items-center space-x-3 mb-4">
            <span className="text-3xl">{petConfig?.emoji}</span>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{selectedPet.name} - {breedInfo.name}</h3>
              <p className="text-gray-600">Breed-specific health considerations</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Common Health Concerns:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {breedInfo.healthConcerns.slice(0, 3).map((concern, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-red-400 rounded-full"></span>
                    <span>{concern}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Special Care Needs:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {breedInfo.specialCare.slice(0, 3).map((care, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                    <span>{care}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {allTips.map((tip) => (
          <div
            key={tip.id}
            className={`rounded-xl p-6 border-2 transition-all duration-300 hover:shadow-lg relative ${
              tip.breedSpecific 
                ? 'bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200' 
                : 'bg-gray-50 border-gray-200'
            } ${completedTips.has(tip.id) ? 'ring-2 ring-green-400 bg-green-50' : ''}`}
          >
            {/* Action buttons */}
            <div className="absolute top-2 right-2 flex space-x-1">
              <button
                onClick={() => toggleBookmark(tip.id)}
                className={`p-1 rounded-full transition-colors ${
                  bookmarkedTips.has(tip.id) 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-white text-gray-400 hover:text-blue-500'
                }`}
                title={bookmarkedTips.has(tip.id) ? 'Remove bookmark' : 'Bookmark tip'}
              >
                📌
              </button>
              <button
                onClick={() => toggleCompleted(tip.id)}
                className={`p-1 rounded-full transition-colors ${
                  completedTips.has(tip.id) 
                    ? 'bg-green-500 text-white' 
                    : 'bg-white text-gray-400 hover:text-green-500'
                }`}
                title={completedTips.has(tip.id) ? 'Mark as incomplete' : 'Mark as completed'}
              >
                {completedTips.has(tip.id) ? '✅' : '⭕'}
              </button>
            </div>

            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{getCategoryIcon(tip.category)}</div>
                <div>
                  <h3 className={`font-bold text-lg ${
                    completedTips.has(tip.id) ? 'text-green-800 line-through' : 'text-gray-800'
                  }`}>
                    {tip.title}
                  </h3>
                  {tip.breedSpecific && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      Breed-Specific
                    </span>
                  )}
                </div>
              </div>
              <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(tip.urgency)}`}>
                {getUrgencyIcon(tip.urgency)}
                <span className="capitalize">{tip.urgency}</span>
              </div>
            </div>
            
            <p className={`leading-relaxed mb-4 ${
              completedTips.has(tip.id) ? 'text-green-700' : 'text-gray-700'
            }`}>
              {tip.description}
            </p>
            
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span className="capitalize bg-gray-100 px-2 py-1 rounded-full">
                {tip.category}
              </span>
              <div className="flex items-center space-x-2">
                {bookmarkedTips.has(tip.id) && <span>📌</span>}
                {completedTips.has(tip.id) && <span>✅</span>}
                <span>💡 Health Tip</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {allTips.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <Heart className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-xl font-semibold mb-2">No health tips available</h3>
          <p className="text-gray-400">Health tips will appear based on your pet's breed and type.</p>
        </div>
      )}
        </>
      )}

      {activeTab === 'chat' && (
        <div className="space-y-6">
          <div className="text-center py-8">
            <Bot className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">AI Health Assistant</h3>
            <p className="text-gray-600 mb-4">
              The AI Health Assistant is now available on the Home page for easier access!
            </p>
            <button
              onClick={() => window.location.hash = 'home'}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200"
            >
              Go to Home Page
            </button>
          </div>
          
          <ChatHistory 
            pets={pets} 
            selectedPet={selectedPet}
            onSelectSession={(session) => {
              setChatbotOpen(true);
            }}
          />
          
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <BarChart3 className="w-8 h-8 text-purple-500" />
              <div>
                <h2 className="text-3xl font-bold text-gray-800">Health Insights & Analytics</h2>
                <p className="text-gray-600">Track your pet's health consultation patterns</p>
              </div>
            </div>
          </div>
          
          <HealthInsights pets={pets} />
        </div>
      )}
      
      {/* Health Chatbot */}
      {selectedPet && activeTab === 'tips' && (
        <HealthChatbot
          pet={selectedPet}
          isOpen={chatbotOpen}
          onClose={() => setChatbotOpen(false)}
          onMinimize={() => setChatbotMinimized(!chatbotMinimized)}
          isMinimized={chatbotMinimized}
        />
      )}
    </div>
  );
};

export default HealthTips;