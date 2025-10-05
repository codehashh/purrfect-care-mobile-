import React from 'react';
import { Home, Trophy, Camera, Heart, Stethoscope, Play } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  petCount: number;
  user?: any;
  onRestartRegistration?: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ 
  activeTab, 
  onTabChange, 
  petCount, 
  user,
  onRestartRegistration
}) => {

  const tabs = [
    { id: 'home', label: 'Home', icon: Home, color: 'text-blue-500' },
    { id: 'health-scanner', label: 'Health Scanner', icon: Stethoscope, color: 'text-red-500' },
    { id: 'achievements', label: 'Achievements', icon: Trophy, color: 'text-yellow-500' },
    { id: 'gallery', label: 'Photos', icon: Camera, color: 'text-purple-500' },
    { id: 'health', label: 'Health Tips', icon: Stethoscope, color: 'text-green-500' },
    { id: 'bonding', label: 'Activities', icon: Play, color: 'text-pink-500' },
  ];

  return (
    <nav className="bg-white shadow-xl sticky top-0 z-40 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Heart className="w-10 h-10 text-pink-500 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-xs text-white font-bold">{petCount}</span>
              </div>
            </div>
            <div>
              <span className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                PetBond
              </span>
              <p className="text-xs text-gray-500">{user?.name}'s Pet Family</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {onRestartRegistration && (
              <button
                onClick={onRestartRegistration}
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors"
                title="Start over with pet registration"
              >
                Reset Pets
              </button>
            )}
            <div className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-200 transform hover:scale-105 whitespace-nowrap relative ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : tab.color}`} />
                  <span className="hidden sm:inline font-medium text-sm">{tab.label}</span>
                  
                  {/* Add notification badges for certain tabs */}
                  {tab.id === 'health' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  )}
                </button>
              );
            })}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;