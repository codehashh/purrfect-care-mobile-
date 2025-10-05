import React, { useState } from 'react';
import { Camera, Upload, Heart, Calendar, Trash2, Eye } from 'lucide-react';
import { PhotoChallenge, Pet } from '../types';
import { petTypeConfigs } from '../config/petTypes';

interface PhotoGalleryProps {
  photos: PhotoChallenge[];
  pets: Pet[];
  onAddPhoto: (photo: PhotoChallenge) => Promise<{ success: boolean; error?: string }>;
  onDeletePhoto: (photoId: string) => Promise<{ success: boolean; error?: string }>;
  onLikePhoto: (photoId: string) => Promise<{ success: boolean; error?: string }>;
}

const PhotoGallery: React.FC<PhotoGalleryProps> = ({ 
  photos, 
  pets, 
  onAddPhoto, 
  onDeletePhoto, 
  onLikePhoto 
}) => {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [formData, setFormData] = useState({
    caption: '',
    petId: '',
    challengeType: 'daily-life'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoChallenge | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset file input to allow re-uploading the same file
    e.target.value = '';

    if (!formData.petId) {
      setError('Please select a pet first');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageUrl = event.target?.result as string;
        
        const newPhoto: PhotoChallenge = {
          id: `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          imageUrl,
          caption: formData.caption.trim(),
          petId: formData.petId,
          challengeType: formData.challengeType,
          uploadDate: new Date().toISOString(),
          likes: 0
        };

        const result = await onAddPhoto(newPhoto);
        
        if (result.success) {
          setFormData({ caption: '', petId: '', challengeType: 'daily-life' });
          setShowUploadForm(false);
          // Show success message
          const successDiv = document.createElement('div');
          successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
          successDiv.textContent = 'Photo uploaded successfully! 📸';
          document.body.appendChild(successDiv);
          setTimeout(() => document.body.removeChild(successDiv), 3000);
        } else {
          setError(result.error || 'Failed to upload photo');
        }
        
        setIsSubmitting(false);
      };
      
      reader.onerror = () => {
        setError('Failed to read the image file');
        setIsSubmitting(false);
      };
      
      reader.readAsDataURL(file);
    } catch (err) {
      setError('Failed to process the image');
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (photoId: string) => {
    if (window.confirm('Are you sure you want to delete this photo?')) {
      const result = await onDeletePhoto(photoId);
      if (result.success) {
        // Show success message
        const successDiv = document.createElement('div');
        successDiv.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        successDiv.textContent = 'Photo deleted successfully! 🗑️';
        document.body.appendChild(successDiv);
        setTimeout(() => document.body.removeChild(successDiv), 3000);
      }
    }
  };

  const handleLike = async (photoId: string) => {
    const result = await onLikePhoto(photoId);
    if (result.success) {
      // Show heart animation
      const heartDiv = document.createElement('div');
      heartDiv.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl z-50 pointer-events-none';
      heartDiv.textContent = '❤️';
      heartDiv.style.animation = 'heartPulse 1s ease-out forwards';
      document.body.appendChild(heartDiv);
      setTimeout(() => document.body.removeChild(heartDiv), 1000);
    }
  };

  // Add CSS for heart animation
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes heartPulse {
        0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
        50% { transform: translate(-50%, -50%) scale(1.2); opacity: 1; }
        100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const challengeTypes = [
    { value: 'daily-life', label: 'Daily Life', emoji: '🌅' },
    { value: 'playing', label: 'Playing', emoji: '🎾' },
    { value: 'sleeping', label: 'Sleeping', emoji: '😴' },
    { value: 'eating', label: 'Eating', emoji: '🍽️' },
    { value: 'outdoor', label: 'Outdoor Adventure', emoji: '🌳' },
    { value: 'trick', label: 'Showing Off Tricks', emoji: '🎪' },
    { value: 'cuddles', label: 'Cuddle Time', emoji: '🤗' },
    { value: 'funny', label: 'Funny Moment', emoji: '😂' }
  ];

  const sortedPhotos = photos.sort((a, b) => 
    new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
  );

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Camera className="w-8 h-8 text-blue-500" />
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Photo Challenge Gallery</h2>
            <p className="text-gray-600">Capture and share your pet's precious moments</p>
          </div>
        </div>
        <button
          onClick={() => setShowUploadForm(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-cyan-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
        >
          <Upload className="w-5 h-5" />
          <span>Add Photo</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {showUploadForm && (
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Upload New Photo</h3>
          
          <form className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Challenge Type
                </label>
                <select
                  value={formData.challengeType}
                  onChange={(e) => setFormData(prev => ({ ...prev, challengeType: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  disabled={isSubmitting}
                >
                  {challengeTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.emoji} {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Caption (Optional)
              </label>
              <textarea
                value={formData.caption}
                onChange={(e) => setFormData(prev => ({ ...prev, caption: e.target.value }))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                rows={3}
                placeholder="Tell us about this moment..."
                disabled={isSubmitting}
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Upload Photo *
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                required
                disabled={isSubmitting}
              />
              <p className="text-xs text-gray-500 mt-1">Max file size: 5MB. Supported formats: JPG, PNG, GIF</p>
            </div>
            
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowUploadForm(false);
                  setError(null);
                  setFormData({ caption: '', petId: '', challengeType: 'daily-life' });
                }}
                className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-all duration-200"
                disabled={isSubmitting}
              >
                Cancel
              </button>
            </div>
          </form>
          
          {isSubmitting && (
            <div className="mt-4 flex items-center justify-center space-x-2 text-blue-600">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Uploading photo...</span>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedPhotos.map((photo) => {
          const pet = pets.find(p => p.id === photo.petId);
          const challengeType = challengeTypes.find(t => t.value === photo.challengeType);
          const petConfig = pet ? petTypeConfigs[pet.type] : null;
          
          return (
            <div
              key={photo.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:scale-105 group"
            >
              <div className="aspect-square bg-gray-100 overflow-hidden relative">
                <img
                  src={photo.imageUrl}
                  alt={photo.caption || 'Pet photo'}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                  <button
                    onClick={() => setSelectedPhoto(photo)}
                    className="opacity-0 group-hover:opacity-100 bg-white text-gray-800 p-2 rounded-full transform scale-75 group-hover:scale-100 transition-all duration-200"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
                <button
                  onClick={() => handleDelete(photo.id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-all duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                    {challengeType?.emoji} {challengeType?.label}
                  </span>
                  <button
                    onClick={() => handleLike(photo.id)}
                    className="flex items-center space-x-1 text-red-500 hover:text-red-600 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    <span className="text-sm">{photo.likes || 0}</span>
                  </button>
                </div>
                
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">{petConfig?.emoji}</span>
                  <h3 className="font-semibold text-gray-800">{pet?.name}</h3>
                </div>
                
                {photo.caption && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {photo.caption}
                  </p>
                )}
                
                <div className="flex items-center text-xs text-gray-500">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(photo.uploadDate).toLocaleDateString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {photos.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <Camera className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-xl font-semibold mb-2">No photos yet!</h3>
          <p className="text-gray-400 mb-6">Start capturing your pet's precious moments and create lasting memories.</p>
          <button
            onClick={() => setShowUploadForm(true)}
            className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-cyan-700 transition-all duration-200 transform hover:scale-105"
          >
            Upload Your First Photo
          </button>
        </div>
      )}

      {/* Photo Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl max-h-full overflow-auto">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">Photo Details</h3>
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.caption || 'Pet photo'}
                className="w-full max-h-96 object-contain rounded-lg mb-4"
              />
              {selectedPhoto.caption && (
                <p className="text-gray-700 mb-2">{selectedPhoto.caption}</p>
              )}
              <div className="text-sm text-gray-500">
                Uploaded on {new Date(selectedPhoto.uploadDate).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;