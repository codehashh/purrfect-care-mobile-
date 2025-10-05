import React, { useState } from 'react';
import { Heart, Calendar, Smile, Frown, Meh, Coffee, Zap, Battery, Droplets, Camera, Save } from 'lucide-react';
import { Pet, DailyCheckIn } from '../types';
import { petTypeConfigs } from '../config/petTypes';

interface DailyCheckInProps {
  pets: Pet[];
  checkIns: DailyCheckIn[];
  onAddCheckIn: (checkIn: DailyCheckIn) => void;
}

const DailyCheckInComponent: React.FC<DailyCheckInProps> = ({ pets, checkIns, onAddCheckIn }) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [formData, setFormData] = useState({
    mood: 'normal' as DailyCheckIn['mood'],
    appetite: 3,
    energy: 3,
    bathroom: 'normal' as DailyCheckIn['bathroom'],
    notes: ''
  });

  const today = new Date().toDateString();
  const todayCheckIn = selectedPet ? checkIns.find(c => c.petId === selectedPet.id && new Date(c.date).toDateString() === today) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPet) return;

    const checkIn: DailyCheckIn = {
      id: `checkin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      petId: selectedPet.id,
      date: new Date().toISOString().split('T')[0],
      mood: formData.mood,
      appetite: formData.appetite,
      energy: formData.energy,
      bathroom: formData.bathroom,
      notes: formData.notes
    };

    onAddCheckIn(checkIn);
    
    // Show success message
    const successDiv = document.createElement('div');
    successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    successDiv.textContent = `✅ Daily check-in completed for ${selectedPet.name}!`;
    document.body.appendChild(successDiv);
    setTimeout(() => document.body.removeChild(successDiv), 3000);
  };

  const getMoodIcon = (mood: DailyCheckIn['mood']) => {
    switch (mood) {
      case 'happy': return { icon: '😊', color: 'text-green-600' };
      case 'playful': return { icon: '🎾', color: 'text-blue-600' };
      case 'normal': return { icon: '😐', color: 'text-gray-600' };
      case 'tired': return { icon: '😴', color: 'text-purple-600' };
      case 'sad': return { icon: '😢', color: 'text-blue-500' };
      case 'anxious': return { icon: '😰', color: 'text-orange-600' };
      default: return { icon: '😐', color: 'text-gray-600' };
    }
  };

  const getScaleColor = (value: number) => {
    if (value <= 2) return 'text-red-600';
    if (value <= 3) return 'text-orange-600';
    if (value === 4) return 'text-yellow-600';
    return 'text-green-600';
  };

  const petConfig = selectedPet ? petTypeConfigs[selectedPet.type] : null;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Heart className="w-8 h-8 text-pink-500" />
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Daily Health Check-in</h2>
          <p className="text-gray-600">Monitor your pet's daily wellness</p>
        </div>
      </div>

      {/* Pet Selection */}
      {pets.length > 1 && (
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Select Pet</label>
          <select
            value={selectedPet?.id || ''}
            onChange={(e) => setSelectedPet(pets.find(p => p.id === e.target.value) || null)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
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
          {/* Today's Status */}
          <div className={`p-4 rounded-xl border-2 ${todayCheckIn ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-gray-800">
                Today's Check-in for {selectedPet.name}
              </span>
              {todayCheckIn && (
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  ✅ Completed
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {todayCheckIn 
                ? 'You\'ve already completed today\'s check-in. You can update it below.'
                : 'Complete today\'s wellness check-in to track your pet\'s health.'
              }
            </p>
          </div>

          {/* Check-in Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mood Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                How is {selectedPet.name}'s mood today?
              </label>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                {(['happy', 'playful', 'normal', 'tired', 'sad', 'anxious'] as const).map(mood => {
                  const moodInfo = getMoodIcon(mood);
                  return (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, mood }))}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                        formData.mood === mood
                          ? 'border-pink-500 bg-pink-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-3xl mb-2">{moodInfo.icon}</div>
                      <div className="text-sm font-medium capitalize">{mood}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Appetite Scale */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Appetite Level: {formData.appetite}/5
              </label>
              <div className="flex items-center space-x-4">
                <Coffee className="w-5 h-5 text-gray-400" />
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formData.appetite}
                  onChange={(e) => setFormData(prev => ({ ...prev, appetite: parseInt(e.target.value) }))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className={`font-semibold ${getScaleColor(formData.appetite)}`}>
                  {formData.appetite === 1 ? 'No appetite' :
                   formData.appetite === 2 ? 'Poor' :
                   formData.appetite === 3 ? 'Normal' :
                   formData.appetite === 4 ? 'Good' : 'Excellent'}
                </span>
              </div>
            </div>

            {/* Energy Level */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Energy Level: {formData.energy}/5
              </label>
              <div className="flex items-center space-x-4">
                <Battery className="w-5 h-5 text-gray-400" />
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formData.energy}
                  onChange={(e) => setFormData(prev => ({ ...prev, energy: parseInt(e.target.value) }))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className={`font-semibold ${getScaleColor(formData.energy)}`}>
                  {formData.energy === 1 ? 'Lethargic' :
                   formData.energy === 2 ? 'Low' :
                   formData.energy === 3 ? 'Normal' :
                   formData.energy === 4 ? 'High' : 'Very energetic'}
                </span>
              </div>
            </div>

            {/* Bathroom Habits */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Bathroom Habits
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(['normal', 'constipated', 'diarrhea', 'frequent'] as const).map(bathroom => (
                  <button
                    key={bathroom}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, bathroom }))}
                    className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                      formData.bathroom === bathroom
                        ? 'border-pink-500 bg-pink-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Droplets className="w-5 h-5 mx-auto mb-2 text-blue-500" />
                    <div className="text-sm font-medium capitalize">{bathroom}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                rows={3}
                placeholder={`Any observations about ${selectedPet.name} today...`}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
            >
              <Save className="w-5 h-5" />
              <span>{todayCheckIn ? 'Update' : 'Complete'} Daily Check-in</span>
            </button>
          </form>

          {/* Recent Check-ins */}
          <div className="mt-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Check-ins</h3>
            <div className="space-y-3">
              {checkIns
                .filter(c => c.petId === selectedPet.id)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 7)
                .map(checkIn => {
                  const moodInfo = getMoodIcon(checkIn.mood);
                  return (
                    <div key={checkIn.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="text-2xl">{moodInfo.icon}</div>
                          <div>
                            <div className="font-medium text-gray-800">
                              {new Date(checkIn.date).toLocaleDateString()}
                            </div>
                            <div className="text-sm text-gray-600">
                              Appetite: {checkIn.appetite}/5 • Energy: {checkIn.energy}/5 • {checkIn.bathroom}
                            </div>
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${moodInfo.color} bg-opacity-20`}>
                          {checkIn.mood}
                        </div>
                      </div>
                      {checkIn.notes && (
                        <div className="mt-2 text-sm text-gray-700 bg-white rounded p-2">
                          {checkIn.notes}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyCheckInComponent;