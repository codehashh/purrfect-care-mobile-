import React from 'react';
import { Pet, Achievement, PhotoChallenge } from '../types';
import DailyCompliment from './DailyCompliment';
import HealthChatbot from './HealthChatbot';
import { Trophy, Camera, Heart, Calendar, TrendingUp, Award, Star, Stethoscope, Play, Scan, Bot, Upload, Eye, Ear, Droplets, Ban as Bandage, Apple, Brain, AlertTriangle } from 'lucide-react';
import { petTypeConfigs, getBreedInfo } from '../config/petTypes';

interface HomePageProps {
  pets: Pet[];
  achievements: Achievement[];
  photos: PhotoChallenge[];
  onNavigate: (tab: string) => void;
}

const HomePage: React.FC<HomePageProps> = ({ pets, achievements, photos, onNavigate }) => {
  const user = { name: 'Pet Parent' };
  const [chatbotOpen, setChatbotOpen] = React.useState(false);
  const [selectedPet, setSelectedPet] = React.useState<Pet | null>(pets[0] || null);
  const recentAchievements = achievements
    .sort((a, b) => new Date(b.dateAchieved).getTime() - new Date(a.dateAchieved).getTime())
    .slice(0, 3);

  const recentPhotos = photos
    .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime())
    .slice(0, 3);

  const getBondLevel = () => {
    const totalActivity = achievements.length + photos.length;
    if (totalActivity >= 20) return { level: 'Legendary', color: 'text-purple-600', bg: 'bg-purple-100' };
    if (totalActivity >= 15) return { level: 'Expert', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (totalActivity >= 10) return { level: 'Strong', color: 'text-green-600', bg: 'bg-green-100' };
    if (totalActivity >= 5) return { level: 'Growing', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { level: 'New', color: 'text-gray-600', bg: 'bg-gray-100' };
  };

  const bondLevel = getBondLevel();

  const scanTypes = [
    { type: 'stool', name: 'Stool Analysis', icon: Droplets, color: 'text-brown-600', description: 'Analyze stool consistency and health' },
    { type: 'vomit', name: 'Vomit Check', icon: AlertTriangle, color: 'text-red-600', description: 'Check for concerning signs' },
    { type: 'skin', name: 'Skin & Fur', icon: Scan, color: 'text-green-600', description: 'Examine skin and fur health' },
    { type: 'wound', name: 'Wound Analysis', icon: Bandage, color: 'text-orange-600', description: 'Assess cuts and injuries' },
    { type: 'eye', name: 'Eye Health', icon: Eye, color: 'text-blue-600', description: 'Check eye conditions' },
    { type: 'ear', name: 'Ear Health', icon: Ear, color: 'text-purple-600', description: 'Examine ear health' },
    { type: 'food', name: 'Food Quality', icon: Apple, color: 'text-yellow-600', description: 'Verify food freshness' },
    { type: 'behavior', name: 'Behavior Check', icon: Brain, color: 'text-indigo-600', description: 'Analyze behavior patterns' }
  ];

  return (
    <div className="space-y-8">
      {/* AI Health Scanner Section */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Scan className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">AI Health Scanner</h2>
              <p className="text-green-100">
                Advanced health monitoring with instant AI analysis
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('health-scanner')}
            className="bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-xl transition-all duration-200 transform hover:scale-105 font-semibold"
          >
            Open Scanner
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {scanTypes.slice(0, 4).map((scanType) => {
            const Icon = scanType.icon;
            return (
              <div key={scanType.type} className="bg-white/15 backdrop-blur-sm rounded-lg p-3 text-center">
                <Icon className="w-6 h-6 text-white mx-auto mb-2" />
                <div className="text-sm font-medium">{scanType.name}</div>
                <div className="text-xs text-green-100 mt-1">{scanType.description}</div>
              </div>
            );
          })}
        </div>
        
        <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Bot className="w-5 h-5 text-white" />
            <span className="font-semibold">AI-Powered Analysis</span>
          </div>
          <p className="text-sm text-green-100">
            Take photos of symptoms, behaviors, or health concerns and get instant AI analysis with veterinary-grade insights and recommendations.
          </p>
        </div>
      </div>

      {/* AI Health Assistant Section */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">AI Health Assistant</h2>
              <p className="text-blue-100">
                Get instant, personalized health guidance for your pets
              </p>
            </div>
          </div>
          {selectedPet && (
            <button
              onClick={() => setChatbotOpen(true)}
              className="bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-xl transition-all duration-200 transform hover:scale-105 font-semibold"
            >
              Start Chat
            </button>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4">
            <h4 className="font-semibold mb-2">🩺 Medical Expertise</h4>
            <p className="text-sm text-blue-100">Evidence-based answers about symptoms, treatments, and preventive care</p>
          </div>
          <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4">
            <h4 className="font-semibold mb-2">🐕 Breed-Specific Knowledge</h4>
            <p className="text-sm text-blue-100">Tailored advice based on your pet's breed characteristics and health risks</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold">{pets.length}</div>
            <div className="text-sm text-blue-100">Pets</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{achievements.length}</div>
            <div className="text-sm text-blue-100">Achievements</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{photos.length}</div>
            <div className="text-sm text-blue-100">Memories</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{bondLevel.level}</div>
            <div className="text-sm text-blue-100">Bond Level</div>
          </div>
        </div>
      </div>
      
      <DailyCompliment pets={pets} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pet Overview */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Heart className="w-6 h-6 text-pink-500 mr-2" />
            My Beloved Pets
          </h3>
          <div className="space-y-4">
            {pets.map((pet) => {
              const config = petTypeConfigs[pet.type];
              const breedInfo = pet.breed ? getBreedInfo(pet.type, pet.breed) : null;
              const petAchievements = achievements.filter(a => a.petId === pet.id).length;
              const petPhotos = photos.filter(p => p.petId === pet.id).length;
              
              return (
                <div key={pet.id} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl hover:from-blue-50 hover:to-purple-50 transition-all duration-300">
                  <div className={`w-16 h-16 bg-gradient-to-br ${config?.bgGradient || 'from-blue-400 to-purple-500'} rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg`}>
                    {config?.emoji || pet.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800 text-lg">{pet.name}</h4>
                    <p className="text-xs text-gray-500 mb-1">Owned by {user?.name}</p>
                    <p className="text-sm text-gray-600 mb-1">
                      {pet.type}
                      {pet.breed && ` • ${pet.breed}`}
                      {pet.age && ` • ${pet.age} years old`}
                      {pet.weight && ` • ${pet.weight} lbs`}
                    </p>
                    {breedInfo && (
                      <p className="text-xs text-gray-500 mb-1">
                        {breedInfo.temperament.slice(0, 2).join(', ')} • {breedInfo.size} size
                      </p>
                    )}
                    <div className="flex items-center space-x-3 text-xs">
                      <span className="flex items-center space-x-1 text-yellow-600">
                        <Trophy className="w-3 h-3" />
                        <span>{petAchievements}</span>
                      </span>
                      <span className="flex items-center space-x-1 text-blue-600">
                        <Camera className="w-3 h-3" />
                        <span>{petPhotos}</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {pets.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Heart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No pets added yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="w-6 h-6 text-green-500 mr-2" />
            Quick Stats
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
              <div className="flex items-center space-x-3">
                <Trophy className="w-6 h-6 text-yellow-500" />
                <span className="text-gray-700 font-medium">Achievements</span>
              </div>
              <span className="font-bold text-yellow-600 text-xl">{achievements.length}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
              <div className="flex items-center space-x-3">
                <Camera className="w-6 h-6 text-blue-500" />
                <span className="text-gray-700 font-medium">Photos</span>
              </div>
              <span className="font-bold text-blue-600 text-xl">{photos.length}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
              <div className="flex items-center space-x-3">
                <Heart className="w-6 h-6 text-green-500" />
                <span className="text-gray-700 font-medium">Bond Level</span>
              </div>
              <span className={`font-bold text-lg px-3 py-1 rounded-full ${bondLevel.bg} ${bondLevel.color}`}>
                {bondLevel.level}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
              <div className="flex items-center space-x-3">
                <Star className="w-6 h-6 text-purple-500" />
                <span className="text-gray-700 font-medium">Total Memories</span>
              </div>
              <span className="font-bold text-purple-600 text-xl">{achievements.length + photos.length}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Award className="w-6 h-6 text-indigo-500 mr-2" />
            Recent Activity
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {[...recentAchievements.map(achievement => ({
              type: 'achievement',
              data: achievement,
              date: achievement.dateAchieved
            })), ...recentPhotos.map(photo => ({
              type: 'photo',
              data: photo,
              date: photo.uploadDate
            }))]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .slice(0, 6)
              .map((item, index) => {
                const pet = pets.find(p => p.id === (item.type === 'achievement' ? item.data.petId : item.data.petId));
                const config = pet ? petTypeConfigs[pet.type] : null;
                
                return (
                  <div key={`${item.type}-${item.data.id}`} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    {item.type === 'achievement' ? (
                      <Trophy className="w-5 h-5 text-yellow-500 mt-1 flex-shrink-0" />
                    ) : (
                      <Camera className="w-5 h-5 text-blue-500 mt-1 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {item.type === 'achievement' ? item.data.title : 'New photo added'}
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs">{config?.emoji}</span>
                        <span className="text-xs text-gray-600">{pet?.name}</span>
                        {pet?.breed && (
                          <>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-500">{pet.breed}</span>
                          </>
                        )}
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-400">
                          {new Date(item.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            
            {recentAchievements.length === 0 && recentPhotos.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No recent activity</p>
                <p className="text-xs text-gray-400 mt-1">Start adding achievements and photos!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => onNavigate('health')}
            className="text-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105 transform w-full"
          >
            <Stethoscope className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-800 text-sm">Health Tips</h4>
            <p className="text-xs text-gray-600 mt-1">Breed-specific care advice</p>
          </button>
          <button 
            onClick={() => onNavigate('bonding')}
            className="text-center p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-200 hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105 transform w-full"
          >
            <Play className="w-8 h-8 text-pink-500 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-800 text-sm">Bonding Activities</h4>
            <p className="text-xs text-gray-600 mt-1">Strengthen your connection</p>
          </button>
          <button 
            onClick={() => onNavigate('achievements')}
            className="text-center p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200 hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105 transform w-full"
          >
            <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-800 text-sm">Add Achievement</h4>
            <p className="text-xs text-gray-600 mt-1">Celebrate milestones</p>
          </button>
          <button 
            onClick={() => onNavigate('gallery')}
            className="text-center p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-105 transform w-full"
          >
            <Camera className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <h4 className="font-semibold text-gray-800 text-sm">Upload Photo</h4>
            <p className="text-xs text-gray-600 mt-1">Capture precious moments</p>
          </button>
        </div>
      </div>
      
      {/* Health Chatbot */}
      {selectedPet && (
        <HealthChatbot
          pet={selectedPet}
          isOpen={chatbotOpen}
          onClose={() => setChatbotOpen(false)}
          onMinimize={() => {}}
          isMinimized={false}
        />
      )}
    </div>
  );
};

export default HomePage;