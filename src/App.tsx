import React, { useState } from 'react';
import Navigation from './components/Navigation';
import HomePage from './components/HomePage';
import AchievementBoard from './components/AchievementBoard';
import PhotoGallery from './components/PhotoGallery';
import HealthTips from './components/HealthTips';
import BondingActivities from './components/BondingActivities';
import HealthScanner from './components/HealthScanner';
import VetBooking from './components/VetBooking';
import VaccinationTracker from './components/VaccinationTracker';
import SymptomDiary from './components/SymptomDiary';
import PetSetup from './components/PetSetup';
import ErrorBoundary from './components/ErrorBoundary';
import { usePetData } from './hooks/usePetData';
import { Loader2, AlertCircle, AlertTriangle } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user] = useState({ id: 'guest', name: 'Pet Parent', email: 'guest@petbond.app' });
  
  const {
    pets,
    achievements,
    photoChallenges,
    loading,
    error,
    addPet,
    addAchievement,
    deleteAchievement,
    addPhotoChallenge,
    deletePhotoChallenge,
    likePhoto,
    clearError,
    clearAllData
  } = usePetData();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600 text-lg">Loading your personalized pet data...</p>
          <p className="text-gray-400 text-sm mt-2">Setting up your breed-specific companion experience</p>
        </div>
      </div>
    );
  }

  if (pets.length === 0) {
    return (
      <ErrorBoundary>
        <PetSetup onPetsAdded={(newPets) => {
          newPets.forEach(pet => addPet(pet));
        }} />
      </ErrorBoundary>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomePage
            pets={pets}
            achievements={achievements}
            photos={photoChallenges}
            onNavigate={setActiveTab}
          />
        );
      case 'health-scanner':
        return (
          <HealthScanner
            pets={pets}
            onScanComplete={(scan) => {
              // Handle scan completion - could save to database or show results
              console.log('Scan completed:', scan);
            }}
          />
        );
      case 'achievements':
        return (
          <AchievementBoard
            achievements={achievements}
            pets={pets}
            onAddAchievement={addAchievement}
            onDeleteAchievement={deleteAchievement}
          />
        );
      case 'gallery':
        return (
          <PhotoGallery
            photos={photoChallenges}
            pets={pets}
            onAddPhoto={addPhotoChallenge}
            onDeletePhoto={deletePhotoChallenge}
            onLikePhoto={likePhoto}
          />
        );
      case 'health':
        return (
          <HealthTips pets={pets} />
        );
      case 'bonding':
        return (
          <BondingActivities pets={pets} />
        );
      default:
        return null;
    }
  };
  const handleRestartRegistration = () => {
    if (window.confirm('Are you sure you want to restart pet registration? This will delete all your current pet data, achievements, and photos. This action cannot be undone.')) {
      clearAllData();
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <Navigation 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          petCount={pets.length}
          user={user}
          onRestartRegistration={handleRestartRegistration}
        />
        
        {error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-red-700">{error}</span>
              </div>
              <button
                onClick={clearError}
                className="text-red-500 hover:text-red-700 text-sm font-medium"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderContent()}
        </main>
        
        <footer className="bg-white border-t border-gray-200 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="text-center text-gray-500 text-sm">
              <p>Made with ❤️ for pet lovers everywhere</p>
              <p className="mt-1">PetBond - Your Personalized Pet Companion with Breed-Specific Care</p>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;