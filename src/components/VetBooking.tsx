import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Phone, User, Plus, Edit3, Trash2, Bell } from 'lucide-react';
import { Pet, VetAppointment } from '../types';
import { petTypeConfigs } from '../config/petTypes';

interface VetBookingProps {
  pets: Pet[];
  appointments: VetAppointment[];
  onBookAppointment: (appointment: VetAppointment) => void;
  onUpdateAppointment: (appointment: VetAppointment) => void;
  onCancelAppointment: (appointmentId: string) => void;
}

const VetBooking: React.FC<VetBookingProps> = ({
  pets,
  appointments,
  onBookAppointment,
  onUpdateAppointment,
  onCancelAppointment
}) => {
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<VetAppointment | null>(null);
  const [formData, setFormData] = useState({
    petId: '',
    vetName: '',
    vetClinic: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    reminders: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const appointment: VetAppointment = {
      id: editingAppointment?.id || `appointment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      petId: formData.petId,
      vetName: formData.vetName,
      vetClinic: formData.vetClinic,
      appointmentDate: formData.appointmentDate,
      appointmentTime: formData.appointmentTime,
      reason: formData.reason,
      status: 'scheduled',
      reminders: formData.reminders
    };

    if (editingAppointment) {
      onUpdateAppointment(appointment);
    } else {
      onBookAppointment(appointment);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      petId: '',
      vetName: '',
      vetClinic: '',
      appointmentDate: '',
      appointmentTime: '',
      reason: '',
      reminders: true
    });
    setShowBookingForm(false);
    setEditingAppointment(null);
  };

  const handleEdit = (appointment: VetAppointment) => {
    setFormData({
      petId: appointment.petId,
      vetName: appointment.vetName,
      vetClinic: appointment.vetClinic,
      appointmentDate: appointment.appointmentDate,
      appointmentTime: appointment.appointmentTime,
      reason: appointment.reason,
      reminders: appointment.reminders
    });
    setEditingAppointment(appointment);
    setShowBookingForm(true);
  };

  const getStatusColor = (status: VetAppointment['status']) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const upcomingAppointments = appointments
    .filter(apt => apt.status === 'scheduled' && new Date(apt.appointmentDate) >= new Date())
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime());

  const pastAppointments = appointments
    .filter(apt => apt.status === 'completed' || new Date(apt.appointmentDate) < new Date())
    .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Calendar className="w-8 h-8 text-green-500" />
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Vet Appointments</h2>
            <p className="text-gray-600">Schedule and manage veterinary visits</p>
          </div>
        </div>
        <button
          onClick={() => setShowBookingForm(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 transform hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          <span>Book Appointment</span>
        </button>
      </div>

      {/* Booking Form */}
      {showBookingForm && (
        <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            {editingAppointment ? 'Edit Appointment' : 'Book New Appointment'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Pet *</label>
                <select
                  value={formData.petId}
                  onChange={(e) => setFormData(prev => ({ ...prev, petId: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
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
                <label className="block text-sm font-semibold text-gray-700 mb-2">Veterinarian *</label>
                <input
                  type="text"
                  value={formData.vetName}
                  onChange={(e) => setFormData(prev => ({ ...prev, vetName: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Dr. Smith"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Clinic/Hospital *</label>
              <input
                type="text"
                value={formData.vetClinic}
                onChange={(e) => setFormData(prev => ({ ...prev, vetClinic: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Happy Paws Veterinary Clinic"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Date *</label>
                <input
                  type="date"
                  value={formData.appointmentDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointmentDate: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Time *</label>
                <input
                  type="time"
                  value={formData.appointmentTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointmentTime: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Reason for Visit *</label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                rows={3}
                placeholder="Annual checkup, vaccination, health concern..."
                required
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="reminders"
                checked={formData.reminders}
                onChange={(e) => setFormData(prev => ({ ...prev, reminders: e.target.checked }))}
                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <label htmlFor="reminders" className="text-sm text-gray-700">
                Send appointment reminders
              </label>
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
              >
                {editingAppointment ? 'Update Appointment' : 'Book Appointment'}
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

      {/* Upcoming Appointments */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Upcoming Appointments</h3>
        {upcomingAppointments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No upcoming appointments scheduled</p>
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.map(appointment => {
              const pet = pets.find(p => p.id === appointment.petId);
              const config = pet ? petTypeConfigs[pet.type] : null;
              
              return (
                <div key={appointment.id} className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="text-2xl">{config?.emoji}</span>
                        <div>
                          <h4 className="font-bold text-gray-800">{pet?.name}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                            {appointment.status}
                          </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <User className="w-4 h-4" />
                          <span>{appointment.vetName}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{appointment.vetClinic}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(appointment.appointmentDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{appointment.appointmentTime}</span>
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <p className="text-gray-700 font-medium">Reason: {appointment.reason}</p>
                      </div>
                      
                      {appointment.reminders && (
                        <div className="flex items-center space-x-2 mt-2 text-sm text-blue-600">
                          <Bell className="w-4 h-4" />
                          <span>Reminders enabled</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(appointment)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        title="Edit appointment"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Are you sure you want to cancel this appointment?')) {
                            onCancelAppointment(appointment.id);
                          }
                        }}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Cancel appointment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Past Appointments */}
      {pastAppointments.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Past Appointments</h3>
          <div className="space-y-3">
            {pastAppointments.slice(0, 5).map(appointment => {
              const pet = pets.find(p => p.id === appointment.petId);
              const config = pet ? petTypeConfigs[pet.type] : null;
              
              return (
                <div key={appointment.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{config?.emoji}</span>
                      <div>
                        <span className="font-medium text-gray-800">{pet?.name}</span>
                        <span className="text-gray-500 text-sm ml-2">
                          {new Date(appointment.appointmentDate).toLocaleDateString()} - {appointment.reason}
                        </span>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default VetBooking;