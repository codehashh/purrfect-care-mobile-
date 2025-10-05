import React, { useState } from 'react';
import { Trophy, Plus, Calendar, Star, Trash2, Sparkles } from 'lucide-react';
import { Achievement, Pet } from '../types';
import { petTypeConfigs, getRandomAchievement } from '../config/petTypes';

interface AchievementBoardProps {
  achievements: Achievement[];
  pets: Pet[];
  onAddAchievement: (achievement: Achievement) => Promise<{ success: boolean; error?: string }>;
  onDeleteAchievement: (achievementId: string) => Promise<{ success: boolean; error?: string }>;
}

const AchievementBoard: React.FC<AchievementBoardProps> = ({
  achievements,
  pets,
  onAddAchievement,
  onDeleteAchievement
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    petId: '',
    category: 'milestone' as Achievement['category']
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.petId) {
      setError('Please fill in the achievement title and select a pet');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const newAchievement: Achievement = {
      id: `achievement_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: formData.title.trim(),
      description: formData.description.trim(),
      petId: formData.petId,
      category: formData.category,
      dateAchieved: new Date().toISOString(),
      icon: getCategoryIcon(formData.category)
    };

    const result = await onAddAchievement(newAchievement);
    
    if (result.success) {
      setFormData({ title: '', description: '', petId: '', category: 'milestone' });
      setShowAddForm(false);
      // Show success message with confetti effect
      const successDiv = document.createElement('div');
      successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      successDiv.textContent = '🎉 Achievement added successfully!';
      document.body.appendChild(successDiv);
      setTimeout(() => document.body.removeChild(successDiv), 3000);
      
      // Confetti effect
      createConfetti();
    } else {
      setError(result.error || 'Failed to add achievement');
    }
    
    setIsSubmitting(false);
  };

  const handleDelete = async (achievementId: string) => {
    if (window.confirm('Are you sure you want to delete this achievement?')) {
      const result = await onDeleteAchievement(achievementId);
      if (result.success) {
        const successDiv = document.createElement('div');
        successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        successDiv.textContent = 'Achievement deleted! 🗑️';
        document.body.appendChild(successDiv);
        setTimeout(() => document.body.removeChild(successDiv), 3000);
      }
    }
  };

  const createConfetti = () => {
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div');
      confetti.style.position = 'fixed';
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-10px';
      confetti.style.width = '10px';
      confetti.style.height = '10px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.pointerEvents = 'none';
      confetti.style.zIndex = '9999';
      confetti.style.borderRadius = '50%';
      confetti.style.animation = `confettiFall ${2 + Math.random() * 3}s linear forwards`;
      document.body.appendChild(confetti);
      setTimeout(() => document.body.removeChild(confetti), 5000);
    }
  };

  // Add CSS for confetti animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes confettiFall {
        to {
          transform: translateY(100vh) rotate(360deg);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const suggestAchievement = () => {
    if (pets.length === 0) return;
    
    const randomPet = pets[Math.floor(Math.random() * pets.length)];
    const suggestedTitle = getRandomAchievement(randomPet.type);
    
    setFormData(prev => ({
      ...prev,
      title: suggestedTitle,
      petId: randomPet.id
    }));
  };

  const getCategoryIcon = (category: Achievement['category']) => {
    switch (category) {
      case 'training': return '🎓';
      case 'health': return '🏥';
      case 'social': return '👥';
      case 'fun': return '🎉';
      default: return '🏆';
    }
  };

  const getCategoryColor = (category: Achievement['category']) => {
    switch (category) {
      case 'training': return 'bg-blue-500';
      case 'health': return 'bg-green-500';
      case 'social': return 'bg-purple-500';
      case 'fun': return 'bg-yellow-500';
      default: return 'bg-orange-500';
    }
  };

  const sortedAchievements = achievements.sort((a, b) => 
    new Date(b.dateAchieved).getTime() - new Date(a.dateAchieved).getTime()
  );

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <Sparkles className="w-4 h-4 text-yellow-400 absolute -top-1 -right-1 animate-pulse" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Achievement Board</h2>
            <p className="text-gray-600">Celebrate your pet's milestones!</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
        >
          <Plus className="w-5 h-5" />
          <span>Add Achievement</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {showAddForm && (
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-800">Add New Achievement</h3>
            <button
              onClick={suggestAchievement}
              className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              <Sparkles className="w-4 h-4" />
              <span>Suggest</span>
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Achievement Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, title: e.target.value }));
                    if (error) setError(null);
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="e.g., Learned to sit"
                  required
                  disabled={isSubmitting}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Pet *
                </label>
                <select
                  value={formData.petId}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, petId: e.target.value }));
                    if (error) setError(null);
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  required
                  disabled={isSubmitting}
                >
                  <option value="">Select a pet</option>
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
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as Achievement['category'] }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                disabled={isSubmitting}
              >
                <option value="milestone">🏆 Milestone</option>
                <option value="training">🎓 Training</option>
                <option value="health">🏥 Health</option>
                <option value="social">👥 Social</option>
                <option value="fun">🎉 Fun</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description (Optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                rows={3}
                placeholder="Tell us more about this achievement..."
                disabled={isSubmitting}
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={isSubmitting || !formData.title.trim() || !formData.petId}
                className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Adding...</span>
                  </div>
                ) : (
                  'Add Achievement'
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setError(null);
                  setFormData({ title: '', description: '', petId: '', category: 'milestone' });
                }}
                className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-all duration-200"
                disabled={isSubmitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedAchievements.map((achievement) => {
          const pet = pets.find(p => p.id === achievement.petId);
          const petConfig = pet ? petTypeConfigs[pet.type] : null;
          
          return (
            <div
              key={achievement.id}
              className="bg-gradient-to-br from-white to-gray-50 border-2 border-gray-100 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 ${getCategoryColor(achievement.category)} rounded-full flex items-center justify-center text-white text-xl shadow-lg`}>
                    {achievement.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 text-lg group-hover:text-blue-600 transition-colors">
                      {achievement.title}
                    </h3>
                    {pet && (
                      <p className="text-sm text-gray-600 flex items-center space-x-1">
                        <span>{petConfig?.emoji}</span>
                        <span>{pet.name}</span>
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  <button
                    onClick={() => handleDelete(achievement.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:text-red-700 transition-all duration-200"
                    title="Delete achievement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {achievement.description && (
                <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                  {achievement.description}
                </p>
              )}
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(achievement.dateAchieved).toLocaleDateString()}</span>
                </div>
                <span className="capitalize text-xs font-medium px-2 py-1 bg-gray-100 rounded-full">
                  {achievement.category}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {achievements.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <div className="relative">
            <Trophy className="w-20 h-20 mx-auto mb-6 text-gray-300" />
            <Sparkles className="w-6 h-6 text-yellow-400 absolute top-0 right-1/2 animate-pulse" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No achievements yet!</h3>
          <p className="text-gray-400 mb-6">Start celebrating your pet's milestones and create lasting memories.</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
          >
            Add Your First Achievement
          </button>
        </div>
      )}
    </div>
  );
};

export default AchievementBoard;