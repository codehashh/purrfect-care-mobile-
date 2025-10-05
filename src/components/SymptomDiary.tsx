import React, { useState } from 'react';
import { FileText, Plus, Calendar, Thermometer, Activity, Camera, TrendingUp, AlertTriangle } from 'lucide-react';
import { Pet, SymptomEntry } from '../types';
import { petTypeConfigs } from '../config/petTypes';

interface SymptomDiaryProps {
  pets: Pet[];
  symptoms: SymptomEntry[];
  onAddSymptom: (symptom: SymptomEntry) => void;
}

const SymptomDiary: React.FC<SymptomDiaryProps> = ({ pets, symptoms, onAddSymptom }) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    petId: '',
    symptoms: [] as string[],
    severity: 5,
    description: '',
    temperature: '',
    appetite: 'normal' as const,
    energy: 'normal' as const,
    behavior: ''
  });

  const commonSymptoms = [
    'Vomiting', 'Diarrhea', 'Lethargy', 'Loss of appetite', 'Excessive drinking',
    'Frequent urination', 'Coughing', 'Sneezing', 'Limping', 'Scratching',
    'Shaking/Trembling', 'Difficulty breathing', 'Excessive panting', 'Drooling',
    'Hiding', 'Aggression', 'Restlessness', 'Seizures', 'Discharge from eyes/nose'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const symptomEntry: SymptomEntry = {
      id: `symptom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      petId: formData.petId,
      symptoms: formData.symptoms,
      severity: formData.severity,
      description: formData.description,
      timestamp: new Date().toISOString(),
      temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
      appetite: formData.appetite,
      energy: formData.energy,
      behavior: formData.behavior
    };

    onAddSymptom(symptomEntry);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      petId: '',
      symptoms: [],
      severity: 5,
      description: '',
      temperature: '',
      appetite: 'normal',
      energy: 'normal',
      behavior: ''
    });
    setShowAddForm(false);
  };

  const toggleSymptom = (symptom: string) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const getSeverityColor = (severity: number) => {
    if (severity <= 3) return 'text-green-600 bg-green-100';
    if (severity <= 6) return 'text-yellow-600 bg-yellow-100';
    if (severity <= 8) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getSeverityLabel = (severity: number) => {
    if (severity <= 3) return 'Mild';
    if (severity <= 6) return 'Moderate';
    if (severity <= 8) return 'Concerning';
    return 'Severe';
  };

  const petSymptoms = selectedPet 
    ? symptoms.filter(s => s.petId === selectedPet.id)
    : [];

  const recentSymptoms = petSymptoms
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <FileText className="w-8 h-8 text-orange-500" />
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Symptom Diary</h2>
            <p className="text-gray-600">Track and monitor your pet's health symptoms</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-xl hover:from-orange-600 hover:to-red-700 transition-all duration-200 transform hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          <span>Log Symptoms</span>
        </button>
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

      {/* Add Symptom Form */}
      {showAddForm && (
        <div className="mb-8 p-6 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Log New Symptoms</h3>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Pet *</label>
              <select
                value={formData.petId}
                onChange={(e) => setFormData(prev => ({ ...prev, petId: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                required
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

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Symptoms Observed * (Select all that apply)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {commonSymptoms.map(symptom => (
                  <label key={symptom} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.symptoms.includes(symptom)}
                      onChange={() => toggleSymptom(symptom)}
                      className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                    />
                    <span className="text-sm text-gray-700">{symptom}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Severity Level: {formData.severity}/10 ({getSeverityLabel(formData.severity)})
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.severity}
                onChange={(e) => setFormData(prev => ({ ...prev, severity: parseInt(e.target.value) }))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Mild (1)</span>
                <span>Moderate (5)</span>
                <span>Severe (10)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Temperature (°F)
                </label>
                <div className="relative">
                  <Thermometer className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    step="0.1"
                    value={formData.temperature}
                    onChange={(e) => setFormData(prev => ({ ...prev, temperature: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="101.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Appetite</label>
                <select
                  value={formData.appetite}
                  onChange={(e) => setFormData(prev => ({ ...prev, appetite: e.target.value as any }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="normal">Normal</option>
                  <option value="decreased">Decreased</option>
                  <option value="increased">Increased</option>
                  <option value="none">No appetite</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Energy Level</label>
                <select
                  value={formData.energy}
                  onChange={(e) => setFormData(prev => ({ ...prev, energy: e.target.value as any }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="normal">Normal</option>
                  <option value="low">Low energy</option>
                  <option value="high">High energy</option>
                  <option value="lethargic">Lethargic</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Behavior Changes</label>
              <input
                type="text"
                value={formData.behavior}
                onChange={(e) => setFormData(prev => ({ ...prev, behavior: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                placeholder="e.g., hiding, more clingy, aggressive..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Additional Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                rows={4}
                placeholder="Describe what you observed, when it started, any triggers, etc..."
                required
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={formData.symptoms.length === 0}
                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Log Symptoms
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedPet && (
        <div className="space-y-6">
          {/* Recent Symptoms */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Recent Symptoms for {selectedPet.name}
            </h3>
            
            {recentSymptoms.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No symptoms recorded</p>
                <p className="text-sm">Start tracking symptoms to monitor {selectedPet.name}'s health</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentSymptoms.map(symptom => (
                  <div key={symptom.id} className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-6 border border-orange-200">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <Calendar className="w-5 h-5 text-orange-600" />
                          <span className="font-semibold text-gray-800">
                            {new Date(symptom.timestamp).toLocaleDateString()} at {new Date(symptom.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        
                        <div className="mb-3">
                          <h4 className="font-semibold text-gray-800 mb-2">Symptoms:</h4>
                          <div className="flex flex-wrap gap-2">
                            {symptom.symptoms.map(s => (
                              <span key={s} className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3 text-sm">
                          <div>
                            <span className="text-gray-600">Severity:</span>
                            <div className={`inline-block ml-2 px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(symptom.severity)}`}>
                              {symptom.severity}/10 ({getSeverityLabel(symptom.severity)})
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-600">Appetite:</span>
                            <span className="ml-2 capitalize">{symptom.appetite}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Energy:</span>
                            <span className="ml-2 capitalize">{symptom.energy}</span>
                          </div>
                          {symptom.temperature && (
                            <div>
                              <span className="text-gray-600">Temp:</span>
                              <span className="ml-2">{symptom.temperature}°F</span>
                            </div>
                          )}
                        </div>
                        
                        {symptom.behavior && (
                          <div className="mb-3">
                            <span className="text-gray-600 font-medium">Behavior:</span>
                            <span className="ml-2">{symptom.behavior}</span>
                          </div>
                        )}
                        
                        <div className="bg-white rounded-lg p-3">
                          <p className="text-gray-700">{symptom.description}</p>
                        </div>
                      </div>
                      
                      {symptom.severity >= 7 && (
                        <div className="ml-4">
                          <div className="flex items-center space-x-2 px-3 py-2 bg-red-100 rounded-full">
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                            <span className="text-red-800 text-sm font-medium">High Severity</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Symptom Trends */}
          {petSymptoms.length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-blue-800">Health Trends</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-3 bg-white rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{petSymptoms.length}</div>
                  <div className="text-sm text-gray-600">Total Entries</div>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {Math.round(petSymptoms.reduce((sum, s) => sum + s.severity, 0) / petSymptoms.length * 10) / 10}
                  </div>
                  <div className="text-sm text-gray-600">Avg Severity</div>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {petSymptoms.filter(s => new Date(s.timestamp) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                  </div>
                  <div className="text-sm text-gray-600">This Week</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SymptomDiary;