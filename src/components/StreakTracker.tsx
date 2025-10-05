import React from 'react';
import { Flame, Calendar, Target, TrendingUp, Award, Zap } from 'lucide-react';
import { Pet, HealthStreak } from '../types';
import { petTypeConfigs } from '../config/petTypes';

interface StreakTrackerProps {
  pets: Pet[];
  streaks: HealthStreak[];
}

const StreakTracker: React.FC<StreakTrackerProps> = ({ pets, streaks }) => {
  const [selectedPet, setSelectedPet] = React.useState<Pet | null>(pets[0] || null);

  const streakTypes = [
    { type: 'daily-checkin', name: 'Daily Check-ins', icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100' },
    { type: 'medication', name: 'Medication', icon: Target, color: 'text-green-600', bg: 'bg-green-100' },
    { type: 'exercise', name: 'Exercise', icon: Zap, color: 'text-orange-600', bg: 'bg-orange-100' },
    { type: 'grooming', name: 'Grooming', icon: Award, color: 'text-purple-600', bg: 'bg-purple-100' }
  ];

  const petStreaks = selectedPet 
    ? streaks.filter(s => s.petId === selectedPet.id)
    : [];

  const getStreakStatus = (streak: HealthStreak) => {
    const lastActivity = new Date(streak.lastActivity);
    const today = new Date();
    const daysSinceActivity = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSinceActivity === 0) return { status: 'active', color: 'text-green-600' };
    if (daysSinceActivity === 1) return { status: 'at-risk', color: 'text-yellow-600' };
    return { status: 'broken', color: 'text-red-600' };
  };

  const getMotivationalMessage = (streak: HealthStreak) => {
    const status = getStreakStatus(streak);
    const streakType = streakTypes.find(t => t.type === streak.type);
    
    if (status.status === 'active') {
      if (streak.currentStreak >= 30) return `🔥 Incredible! ${streak.currentStreak} days strong!`;
      if (streak.currentStreak >= 14) return `⭐ Amazing streak! Keep it up!`;
      if (streak.currentStreak >= 7) return `🎉 One week milestone reached!`;
      return `💪 Great start! Day ${streak.currentStreak}!`;
    } else if (status.status === 'at-risk') {
      return `⚠️ Don't break your ${streak.currentStreak}-day streak!`;
    } else {
      return `💔 Streak ended. Start fresh today!`;
    }
  };

  const getTotalActiveStreaks = () => {
    return petStreaks.filter(streak => getStreakStatus(streak).status === 'active').length;
  };

  const getLongestStreak = () => {
    return Math.max(...petStreaks.map(s => s.longestStreak), 0);
  };

  const getCurrentStreakTotal = () => {
    return petStreaks.reduce((sum, streak) => sum + (getStreakStatus(streak).status === 'active' ? streak.currentStreak : 0), 0);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Flame className="w-8 h-8 text-orange-500" />
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Streak Tracker</h2>
          <p className="text-gray-600">Build healthy habits with daily streaks</p>
        </div>
      </div>

      {/* Pet Selection */}
      {pets.length > 1 && (
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Select Pet</label>
          <select
            value={selectedPet?.id || ''}
            onChange={(e) => setSelectedPet(pets.find(p => p.id === e.target.value) || null)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            {pets.map(pet => {
              const config = petTypeConfigs[pet.type];
              return (
                <option key={pet.id} value={pet.id}>
                  {config?.emoji} {pet.name}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {selectedPet && (
        <div className="space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4 border border-orange-200">
              <div className="flex items-center space-x-3">
                <Flame className="w-8 h-8 text-orange-500" />
                <div>
                  <div className="text-2xl font-bold text-orange-600">{getTotalActiveStreaks()}</div>
                  <div className="text-sm text-orange-700">Active Streaks</div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-8 h-8 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold text-blue-600">{getLongestStreak()}</div>
                  <div className="text-sm text-blue-700">Longest Streak</div>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
              <div className="flex items-center space-x-3">
                <Target className="w-8 h-8 text-green-500" />
                <div>
                  <div className="text-2xl font-bold text-green-600">{getCurrentStreakTotal()}</div>
                  <div className="text-sm text-green-700">Total Days</div>
                </div>
              </div>
            </div>
          </div>

          {/* Streak Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {streakTypes.map(streakType => {
              const streak = petStreaks.find(s => s.type === streakType.type);
              const status = streak ? getStreakStatus(streak) : null;
              const Icon = streakType.icon;
              
              return (
                <div
                  key={streakType.type}
                  className={`rounded-xl p-6 border-2 transition-all duration-300 ${
                    streak && status?.status === 'active'
                      ? 'bg-gradient-to-br from-orange-50 to-red-50 border-orange-300 shadow-lg'
                      : streak && status?.status === 'at-risk'
                      ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-300'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`p-3 rounded-full ${streakType.bg}`}>
                        <Icon className={`w-6 h-6 ${streakType.color}`} />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-800">{streakType.name}</h3>
                        <p className="text-sm text-gray-600">Daily consistency</p>
                      </div>
                    </div>
                    
                    {streak && (
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${status?.color}`}>
                          {status?.status === 'active' ? streak.currentStreak : 0}
                        </div>
                        <div className="text-xs text-gray-500">days</div>
                      </div>
                    )}
                  </div>
                  
                  {streak ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Current Streak:</span>
                        <span className={`font-semibold ${status?.color}`}>
                          {status?.status === 'active' ? streak.currentStreak : 0} days
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Best Streak:</span>
                        <span className="font-semibold text-purple-600">{streak.longestStreak} days</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Last Activity:</span>
                        <span className="text-gray-500">
                          {new Date(streak.lastActivity).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className={`p-3 rounded-lg text-sm font-medium ${
                        status?.status === 'active' ? 'bg-green-100 text-green-800' :
                        status?.status === 'at-risk' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {getMotivationalMessage(streak)}
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress to next milestone</span>
                          <span>{streak.currentStreak % 7}/7</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${
                              status?.status === 'active' ? 'bg-gradient-to-r from-orange-500 to-red-500' : 'bg-gray-400'
                            }`}
                            style={{ width: `${((streak.currentStreak % 7) / 7) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-500 text-sm mb-3">No streak started yet</p>
                      <button className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg text-sm hover:from-orange-600 hover:to-red-600 transition-colors">
                        Start Streak
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Streak Calendar View */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 border border-gray-200">
            <h3 className="font-semibold text-gray-800 mb-4">This Week's Activity</h3>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (6 - i));
                const isToday = date.toDateString() === new Date().toDateString();
                
                return (
                  <div key={i} className="text-center">
                    <div className="text-xs text-gray-500 mb-1">
                      {date.toLocaleDateString('en', { weekday: 'short' })}
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                      isToday 
                        ? 'bg-orange-500 text-white' 
                        : i < 5 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {isToday ? '🔥' : i < 5 ? '✓' : '○'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Motivational Section */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
            <h3 className="font-semibold text-purple-800 mb-3">🎯 Streak Goals</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-2">Weekly Challenge</h4>
                <p className="text-sm text-gray-600">Complete all daily activities for 7 days straight</p>
                <div className="mt-2 text-xs text-purple-600">Reward: Weekly Champion badge</div>
              </div>
              <div className="bg-white rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-2">Monthly Goal</h4>
                <p className="text-sm text-gray-600">Maintain at least 2 active streaks for 30 days</p>
                <div className="mt-2 text-xs text-purple-600">Reward: Consistency Master badge</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreakTracker;