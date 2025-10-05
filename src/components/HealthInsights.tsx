import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, MessageSquare, Clock, Brain, Heart } from 'lucide-react';
import { Pet } from '../types';
import { chatStorage } from '../services/chatStorage';
import { petTypeConfigs } from '../config/petTypes';

interface HealthInsightsProps {
  pets: Pet[];
}

const HealthInsights: React.FC<HealthInsightsProps> = ({ pets }) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    if (selectedPet) {
      const petAnalytics = chatStorage.getChatAnalytics(selectedPet.id);
      setAnalytics(petAnalytics);
    }
  }, [selectedPet]);

  if (pets.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="text-center py-8 text-gray-500">
          <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No pets available for health insights</p>
        </div>
      </div>
    );
  }

  const petConfig = selectedPet ? petTypeConfigs[selectedPet.type] : null;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <BarChart3 className="w-6 h-6 text-purple-500" />
          <h3 className="text-xl font-bold text-gray-800">Health Insights</h3>
        </div>
        
        {pets.length > 1 && (
          <select
            value={selectedPet?.id || ''}
            onChange={(e) => setSelectedPet(pets.find(p => p.id === e.target.value) || null)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
        )}
      </div>

      {selectedPet && analytics && (
        <div className="space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Total Chats</span>
              </div>
              <div className="text-2xl font-bold text-blue-900">{analytics.totalSessions}</div>
            </div>
            
            <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">Messages</span>
              </div>
              <div className="text-2xl font-bold text-green-900">{analytics.totalMessages}</div>
            </div>
            
            <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <div className="flex items-center space-x-2 mb-2">
                <Brain className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">Avg/Session</span>
              </div>
              <div className="text-2xl font-bold text-purple-900">{analytics.averageMessagesPerSession}</div>
            </div>
            
            <div className="bg-gradient-to-r from-pink-50 to-pink-100 p-4 rounded-lg border border-pink-200">
              <div className="flex items-center space-x-2 mb-2">
                <Heart className="w-5 h-5 text-pink-600" />
                <span className="text-sm font-medium text-pink-800">Health Focus</span>
              </div>
              <div className="text-lg font-bold text-pink-900">
                {analytics.topTopics[0]?.topic || 'General'}
              </div>
            </div>
          </div>

          {/* Pet Profile Summary */}
          <div className={`bg-gradient-to-r ${petConfig?.bgGradient} bg-opacity-10 rounded-lg p-4 border border-opacity-20`}>
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-2xl">{petConfig?.emoji}</span>
              <div>
                <h4 className="font-bold text-gray-800">{selectedPet.name}'s Health Journey</h4>
                <p className="text-sm text-gray-600">
                  {selectedPet.breed} • {selectedPet.age ? `${selectedPet.age} years old` : 'Age not specified'}
                </p>
              </div>
            </div>
            
            {analytics.lastActivity && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>Last health consultation: {new Date(analytics.lastActivity).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Top Health Topics */}
          {analytics.topTopics.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">Most Discussed Health Topics</h4>
              <div className="space-y-2">
                {analytics.topTopics.map((topic: any, index: number) => (
                  <div key={topic.topic} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                        index === 0 ? 'bg-yellow-500' : 
                        index === 1 ? 'bg-gray-400' : 
                        index === 2 ? 'bg-orange-400' : 'bg-gray-300'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="font-medium text-gray-800 capitalize">{topic.topic}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${Math.min(100, (topic.count / Math.max(...analytics.topTopics.map((t: any) => t.count))) * 100)}%` 
                          }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-8 text-right">{topic.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Health Recommendations */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
            <h4 className="font-semibold text-green-800 mb-2">Personalized Recommendations</h4>
            <div className="space-y-2 text-sm text-green-700">
              {analytics.totalSessions === 0 && (
                <p>• Start chatting with our AI assistant to get personalized health insights</p>
              )}
              {analytics.totalSessions > 0 && analytics.totalSessions < 5 && (
                <p>• Continue regular health consultations to build a comprehensive health profile</p>
              )}
              {analytics.topTopics[0]?.topic === 'food' && (
                <p>• Consider scheduling a nutrition consultation with your veterinarian</p>
              )}
              {analytics.topTopics[0]?.topic === 'exercise' && (
                <p>• Great focus on exercise! Keep monitoring {selectedPet.name}'s activity levels</p>
              )}
              {analytics.averageMessagesPerSession > 10 && (
                <p>• You're very engaged in {selectedPet.name}'s health - excellent pet parenting!</p>
              )}
              <p>• Regular vet checkups remain important alongside AI consultations</p>
            </div>
          </div>
        </div>
      )}

      {(!analytics || analytics.totalSessions === 0) && (
        <div className="text-center py-8 text-gray-500">
          <Brain className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <h4 className="font-semibold mb-2">No Health Data Yet</h4>
          <p className="text-sm mb-4">
            Start chatting with our AI health assistant to generate insights about {selectedPet?.name}'s health patterns.
          </p>
        </div>
      )}
    </div>
  );
};

export default HealthInsights;