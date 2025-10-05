import React, { useState } from 'react';
import { Shield, Plus, Calendar, AlertTriangle, CheckCircle, Clock, Syringe } from 'lucide-react';
import { Pet, VaccinationRecord } from '../types';
import { petTypeConfigs } from '../config/petTypes';

interface VaccinationTrackerProps {
  pets: Pet[];
  vaccinations: VaccinationRecord[];
  onAddVaccination: (vaccination: VaccinationRecord) => void;
  onUpdateVaccination: (vaccination: VaccinationRecord) => void;
}

const VaccinationTracker: React.FC<VaccinationTrackerProps> = ({
  pets,
  vaccinations,
  onAddVaccination,
  onUpdateVaccination
}) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    petId: '',
    vaccineName: '',
    dateGiven: '',
    nextDueDate: '',
    veterinarian: '',
    batchNumber: '',
    notes: ''
  });

  const commonVaccines = {
    Dog: [
      'DHPP (Distemper, Hepatitis, Parvovirus, Parainfluenza)',
      'Rabies',
      'Bordetella (Kennel Cough)',
      'Lyme Disease',
      'Leptospirosis',
      'Canine Influenza'
    ],
    Cat: [
      'FVRCP (Feline Viral Rhinotracheitis, Calicivirus, Panleukopenia)',
      'Rabies',
      'FeLV (Feline Leukemia)',
      'FIV (Feline Immunodeficiency Virus)'
    ]
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const vaccination: VaccinationRecord = {
      id: `vaccination_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      petId: formData.petId,
      vaccineName: formData.vaccineName,
      dateGiven: formData.dateGiven,
      nextDueDate: formData.nextDueDate,
      veterinarian: formData.veterinarian,
      batchNumber: formData.batchNumber,
      notes: formData.notes,
      completed: true
    };

    onAddVaccination(vaccination);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      petId: '',
      vaccineName: '',
      dateGiven: '',
      nextDueDate: '',
      veterinarian: '',
      batchNumber: '',
      notes: ''
    });
    setShowAddForm(false);
  };

  const getVaccinationStatus = (vaccination: VaccinationRecord) => {
    const nextDue = new Date(vaccination.nextDueDate);
    const today = new Date();
    const daysUntilDue = Math.ceil((nextDue.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilDue < 0) {
      return { status: 'overdue', color: 'text-red-600', bg: 'bg-red-100', icon: AlertTriangle };
    } else if (daysUntilDue <= 30) {
      return { status: 'due-soon', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: Clock };
    } else {
      return { status: 'current', color: 'text-green-600', bg: 'bg-green-100', icon: CheckCircle };
    }
  };

  const petVaccinations = selectedPet 
    ? vaccinations.filter(v => v.petId === selectedPet.id)
    : [];

  const upcomingVaccinations = petVaccinations
    .filter(v => new Date(v.nextDueDate) >= new Date())
    .sort((a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime());

  const overdueVaccinations = petVaccinations
    .filter(v => new Date(v.nextDueDate) < new Date());

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Shield className="w-8 h-8 text-blue-500" />
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Vaccination Tracker</h2>
            <p className="text-gray-600">Keep your pets protected and up-to-date</p>
          </div>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          <span>Add Vaccination</span>
        </button>
      </div>

      {/* Pet Selection */}
      {pets.length > 1 && (
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">Select Pet</label>
          <select
            value={selectedPet?.id || ''}
            onChange={(e) => setSelectedPet(pets.find(p => p.id === e.target.value) || null)}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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

      {/* Add Vaccination Form */}
      {showAddForm && (
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Add Vaccination Record</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Pet *</label>
                <select
                  value={formData.petId}
                  onChange={(e) => setFormData(prev => ({ ...prev, petId: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                <label className="block text-sm font-semibold text-gray-700 mb-2">Vaccine Name *</label>
                <select
                  value={formData.vaccineName}
                  onChange={(e) => setFormData(prev => ({ ...prev, vaccineName: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select vaccine</option>
                  {formData.petId && (() => {
                    const pet = pets.find(p => p.id === formData.petId);
                    const vaccines = pet ? commonVaccines[pet.type as keyof typeof commonVaccines] || [] : [];
                    return vaccines.map(vaccine => (
                      <option key={vaccine} value={vaccine}>{vaccine}</option>
                    ));
                  })()}
                  <option value="Other">Other (specify in notes)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Date Given *</label>
                <input
                  type="date"
                  value={formData.dateGiven}
                  onChange={(e) => setFormData(prev => ({ ...prev, dateGiven: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Next Due Date *</label>
                <input
                  type="date"
                  value={formData.nextDueDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, nextDueDate: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  min={formData.dateGiven}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Veterinarian *</label>
                <input
                  type="text"
                  value={formData.veterinarian}
                  onChange={(e) => setFormData(prev => ({ ...prev, veterinarian: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Dr. Smith"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Batch Number</label>
                <input
                  type="text"
                  value={formData.batchNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, batchNumber: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Optional"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                placeholder="Any additional notes or reactions..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Add Vaccination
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
          {/* Overdue Vaccinations Alert */}
          {overdueVaccinations.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <h3 className="font-semibold text-red-800">Overdue Vaccinations</h3>
              </div>
              <p className="text-red-700 text-sm mb-3">
                {selectedPet.name} has {overdueVaccinations.length} overdue vaccination{overdueVaccinations.length > 1 ? 's' : ''}. Please schedule an appointment with your veterinarian.
              </p>
              <div className="space-y-2">
                {overdueVaccinations.map(vaccination => (
                  <div key={vaccination.id} className="flex items-center justify-between bg-white rounded-lg p-3">
                    <span className="font-medium">{vaccination.vaccineName}</span>
                    <span className="text-red-600 text-sm">
                      Due: {new Date(vaccination.nextDueDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Vaccination Schedule */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Vaccination Schedule for {selectedPet.name}
            </h3>
            
            {petVaccinations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Syringe className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No vaccination records found</p>
                <p className="text-sm">Add your first vaccination record to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {petVaccinations
                  .sort((a, b) => new Date(b.dateGiven).getTime() - new Date(a.dateGiven).getTime())
                  .map(vaccination => {
                    const status = getVaccinationStatus(vaccination);
                    const StatusIcon = status.icon;
                    
                    return (
                      <div key={vaccination.id} className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <Syringe className="w-5 h-5 text-blue-600" />
                              <h4 className="font-bold text-gray-800">{vaccination.vaccineName}</h4>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4" />
                                <span>Given: {new Date(vaccination.dateGiven).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Clock className="w-4 h-4" />
                                <span>Next Due: {new Date(vaccination.nextDueDate).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Shield className="w-4 h-4" />
                                <span>Vet: {vaccination.veterinarian}</span>
                              </div>
                              {vaccination.batchNumber && (
                                <div className="flex items-center space-x-2">
                                  <span>Batch: {vaccination.batchNumber}</span>
                                </div>
                              )}
                            </div>
                            
                            {vaccination.notes && (
                              <div className="mt-3 p-3 bg-white rounded-lg">
                                <p className="text-sm text-gray-700">{vaccination.notes}</p>
                              </div>
                            )}
                          </div>
                          
                          <div className={`flex items-center space-x-2 px-3 py-2 rounded-full ${status.bg}`}>
                            <StatusIcon className={`w-4 h-4 ${status.color}`} />
                            <span className={`text-sm font-medium ${status.color} capitalize`}>
                              {status.status.replace('-', ' ')}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Vaccination Recommendations */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
            <h4 className="font-semibold text-green-800 mb-3">
              Recommended Vaccines for {selectedPet.type}s
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {(commonVaccines[selectedPet.type as keyof typeof commonVaccines] || []).map(vaccine => (
                <div key={vaccine} className="flex items-center space-x-2 text-sm text-green-700">
                  <CheckCircle className="w-4 h-4" />
                  <span>{vaccine}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-green-600 mt-3">
              Consult with your veterinarian to determine the best vaccination schedule for {selectedPet.name} based on their age, lifestyle, and risk factors.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default VaccinationTracker;