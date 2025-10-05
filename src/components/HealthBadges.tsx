import React, { useState } from 'react';
import { Award, Star, Crown, Shield, Heart, Zap, Trophy, Lock } from 'lucide-react';
import { Pet, HealthBadge } from '../types';
import { petTypeConfigs } from '../config/petTypes';

interface HealthBadgesProps {
  pets: Pet[];
  badges: HealthBadge[];
  earnedBadges: string[];
  onEarnBadge: (badgeId: string) => void;
}

const HealthBadges: React.FC<HealthBadgesProps> = ({ pets, badges, earnedBadges, onEarnBadge }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);

  const categories = [
    { value: 'all', label: 'All Badges', icon: Award },
    { value: 'health', label: 'Health', icon: Heart },
    { value: 'care', label: 'Care', icon: Shield },
    { value: 'community', label: 'Community', icon: Star },
    { value: 'milestone', label: 'Milestones', icon: Trophy }
  ];

  const getRarityColor = (rarity: HealthBadge['rarity']) => {
    switch (rarity) {
      case 'common': return 'from-gray-400 to-gray-600';
      case 'rare': return 'from-blue-400 to-blue-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      case 'legendary': return 'from-yellow-400 to-orange-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getRarityIcon = (rarity: HealthBadge['rarity']) => {
    switch (rarity) {
      case 'common': return Star;
      case 'rare': return Shield;
      case 'epic': return Crown;
      case 'legendary': return Trophy;
      default: return Star;
    }
  };

  const filteredBadges = badges.filter(badge => 
    selectedCategory === 'all' || badge.category === selectedCategory
  );

  const earnedCount = badges.filter(badge => earnedBadges.includes(badge.id)).length;
  const totalCount = badges.length;
  const completionPercentage = totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0;

  // Sample badges data
  const sampleBadges: HealthBadge[] = [
    {
      id: 'first-checkin',
      name: 'First Steps',
      description: 'Complete your first daily health check-in',
      icon: '👶',
      category: 'health',
      requirements: 'Complete 1 daily check-in',
      rarity: 'common'
    },
    {
      id: 'week-streak',
      name: 'Consistent Caregiver',
      description: 'Complete daily check-ins for 7 days straight',
      icon: '📅',
      category: 'health',
      requirements: 'Complete 7 consecutive daily check-ins',
      rarity: 'rare'
    },
    {
      id: 'health-scanner',
      name: 'Tech Savvy',
      description: 'Use the AI health scanner 5 times',
      icon: '🔬',
      category: 'health',
      requirements: 'Complete 5 health scans',
      rarity: 'rare'
    },
    {
      id: 'vet-appointment',
      name: 'Responsible Parent',
      description: 'Schedule and complete a vet appointment',
      icon: '🏥',
      category: 'care',
      requirements: 'Complete 1 vet appointment',
      rarity: 'common'
    },
    {
      id: 'vaccination-up-to-date',
      name: 'Prevention Champion',
      description: 'Keep all vaccinations up to date',
      icon: '💉',
      category: 'care',
      requirements: 'All vaccinations current',
      rarity: 'epic'
    },
    {
      id: 'community-helper',
      name: 'Community Helper',
      description: 'Help 10 other pet parents in the community',
      icon: '🤝',
      category: 'community',
      requirements: 'Help 10 community members',
      rarity: 'rare'
    },
    {
      id: 'symptom-tracker',
      name: 'Health Detective',
      description: 'Log symptoms for 30 days',
      icon: '🕵️',
      category: 'health',
      requirements: 'Log symptoms for 30 days',
      rarity: 'epic'
    },
    {
      id: 'perfect-month',
      name: 'Perfect Month',
      description: 'Complete all daily activities for a full month',
      icon: '🏆',
      category: 'milestone',
      requirements: 'Complete all daily activities for 30 days',
      rarity: 'legendary'
    }
  ];

  const allBadges = [...badges, ...sampleBadges];
  const displayBadges = allBadges.filter(badge => 
    selectedCategory === 'all' || badge.category === selectedCategory
  );

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Award className="w-8 h-8 text-yellow-500" />
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Health Badges</h2>
            <p className="text-gray-600">Earn badges for taking great care of your pets</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-2xl font-bold text-yellow-600">{earnedCount}/{allBadges.length}</div>
          <div className="text-sm text-gray-600">Badges Earned</div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-yellow-800">Collection Progress</h3>
          <span className="text-yellow-700 font-bold">{completionPercentage}%</span>
        </div>
        <div className="w-full bg-yellow-200 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-yellow-500 to-orange-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
        <div className="mt-2 text-sm text-yellow-700">
          Keep up the great work! You're doing amazing taking care of your pets.
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {categories.map(category => {
            const Icon = category.icon;
            return (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  selectedCategory === category.value
                    ? 'bg-yellow-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayBadges.map(badge => {
          const isEarned = earnedBadges.includes(badge.id);
          const RarityIcon = getRarityIcon(badge.rarity);
          
          return (
            <div
              key={badge.id}
              className={`relative rounded-xl p-6 border-2 transition-all duration-300 transform hover:scale-105 ${
                isEarned
                  ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-300 shadow-lg'
                  : 'bg-gray-50 border-gray-200 opacity-75'
              }`}
            >
              {/* Rarity Indicator */}
              <div className={`absolute top-2 right-2 w-8 h-8 bg-gradient-to-r ${getRarityColor(badge.rarity)} rounded-full flex items-center justify-center`}>
                <RarityIcon className="w-4 h-4 text-white" />
              </div>

              {/* Lock Overlay for Unearned Badges */}
              {!isEarned && (
                <div className="absolute inset-0 bg-gray-200 bg-opacity-50 rounded-xl flex items-center justify-center">
                  <Lock className="w-8 h-8 text-gray-400" />
                </div>
              )}

              <div className="text-center">
                <div className="text-6xl mb-4">{badge.icon}</div>
                <h3 className={`text-xl font-bold mb-2 ${isEarned ? 'text-gray-800' : 'text-gray-500'}`}>
                  {badge.name}
                </h3>
                <p className={`text-sm mb-4 ${isEarned ? 'text-gray-600' : 'text-gray-400'}`}>
                  {badge.description}
                </p>
                
                <div className="space-y-2">
                  <div className={`text-xs px-2 py-1 rounded-full inline-block ${
                    badge.rarity === 'common' ? 'bg-gray-100 text-gray-700' :
                    badge.rarity === 'rare' ? 'bg-blue-100 text-blue-700' :
                    badge.rarity === 'epic' ? 'bg-purple-100 text-purple-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {badge.rarity.toUpperCase()}
                  </div>
                  
                  <div className={`text-xs ${isEarned ? 'text-gray-500' : 'text-gray-400'}`}>
                    {badge.requirements}
                  </div>
                  
                  {isEarned && badge.earnedDate && (
                    <div className="text-xs text-green-600 font-medium">
                      Earned: {new Date(badge.earnedDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {displayBadges.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Award className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold mb-2">No badges in this category</h3>
          <p>Try selecting a different category to see available badges.</p>
        </div>
      )}

      {/* Achievement Tips */}
      <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-3">💡 Tips to Earn More Badges</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
          <div className="flex items-start space-x-2">
            <span>📅</span>
            <span>Complete daily check-ins consistently to earn streak badges</span>
          </div>
          <div className="flex items-start space-x-2">
            <span>🔬</span>
            <span>Use the AI health scanner regularly to unlock tech badges</span>
          </div>
          <div className="flex items-start space-x-2">
            <span>🏥</span>
            <span>Keep up with vet appointments and vaccinations for care badges</span>
          </div>
          <div className="flex items-start space-x-2">
            <span>🤝</span>
            <span>Participate in the community to earn social badges</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthBadges;