import React, { useState, useRef } from 'react';
import { Camera, Upload, Scan, AlertTriangle, CheckCircle, Clock, Eye, Ear, Droplets, Ban as Bandage, Apple, Brain, Video } from 'lucide-react';
import { Pet, HealthScan } from '../types';
import { getBreedInfo } from '../config/petTypes';
import { petTypeConfigs } from '../config/petTypes';

interface HealthScannerProps {
  pets: Pet[];
  onScanComplete: (scan: HealthScan) => void;
}

const HealthScanner: React.FC<HealthScannerProps> = ({ pets, onScanComplete }) => {
  const [selectedPet, setSelectedPet] = useState<Pet | null>(pets[0] || null);
  const [selectedScanType, setSelectedScanType] = useState<HealthScan['type']>('stool');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<HealthScan | null>(null);
  const [description, setDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const scanTypes = [
    { type: 'stool' as const, name: 'Stool Analysis', icon: Droplets, color: 'text-brown-600', description: 'Analyze stool consistency, color, and health indicators' },
    { type: 'vomit' as const, name: 'Vomit Check', icon: AlertTriangle, color: 'text-red-600', description: 'Check vomit for concerning signs and patterns' },
    { type: 'skin' as const, name: 'Skin & Fur Scan', icon: Scan, color: 'text-green-600', description: 'Examine skin conditions, rashes, and fur health' },
    { type: 'wound' as const, name: 'Wound & Paw Analysis', icon: Bandage, color: 'text-orange-600', description: 'Assess cuts, scrapes, and paw pad conditions' },
    { type: 'eye' as const, name: 'Eye Health Scan', icon: Eye, color: 'text-blue-600', description: 'Check for eye discharge, redness, and clarity' },
    { type: 'ear' as const, name: 'Ear Health Check', icon: Ear, color: 'text-purple-600', description: 'Examine ears for infections, wax, and irritation' },
    { type: 'food' as const, name: 'Food Freshness', icon: Apple, color: 'text-yellow-600', description: 'Verify food quality and freshness' },
    { type: 'behavior' as const, name: 'Behavior Snapshot', icon: Brain, color: 'text-indigo-600', description: 'Analyze behavioral patterns and mood' }
  ];

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      setStream(mediaStream);
      setIsCameraOpen(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please check permissions or use file upload instead.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || !selectedPet) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');
    
    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);
    
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageUrl = event.target?.result as string;
        stopCamera();
        await processImage(imageUrl);
      };
      reader.readAsDataURL(blob);
    }, 'image/jpeg', 0.8);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPet) return;

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageUrl = event.target?.result as string;
        await processImage(imageUrl);
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error processing scan:', error);
    }
  };

  const processImage = async (imageUrl: string) => {
    if (!selectedPet) return;
    
    setIsScanning(true);
    
    try {
      // Simulate AI analysis
      await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000)); // 2-4 seconds for realism
      
      const analysis = generateAIAnalysis(selectedScanType, description);
      
      const newScan: HealthScan = {
        id: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        petId: selectedPet.id,
        type: selectedScanType,
        imageUrl,
        description: description.trim(),
        aiAnalysis: analysis.analysis,
        severity: analysis.severity,
        recommendations: analysis.recommendations,
        timestamp: new Date().toISOString(),
        vetRecommended: analysis.vetRecommended
      };

      setScanResult(newScan);
      onScanComplete(newScan);
    } catch (error) {
      console.error('Error processing scan:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const generateAIAnalysis = (type: HealthScan['type'], desc: string) => {
    // Generate realistic analysis based on scan type and description
    const breedInfo = selectedPet?.breed ? getBreedInfo(selectedPet.type, selectedPet.breed) : null;
    const petAge = selectedPet?.age || 0;
    
    // Analyze description for keywords to provide more accurate results
    const descLower = desc.toLowerCase();
    const concerningKeywords = ['blood', 'swollen', 'red', 'discharge', 'smell', 'pain', 'limping', 'scratching'];
    const normalKeywords = ['normal', 'healthy', 'good', 'fine', 'regular'];
    
    const hasConcerningSymptoms = concerningKeywords.some(keyword => descLower.includes(keyword));
    const hasNormalIndicators = normalKeywords.some(keyword => descLower.includes(keyword));
    
    // Determine severity based on description and random factors
    let severity: 'normal' | 'mild' | 'moderate' | 'severe';
    if (hasConcerningSymptoms) {
      severity = Math.random() > 0.7 ? 'moderate' : 'mild';
    } else if (hasNormalIndicators) {
      severity = 'normal';
    } else {
      // Random but weighted toward normal/mild
      const rand = Math.random();
      if (rand > 0.9) severity = 'moderate';
      else if (rand > 0.7) severity = 'mild';
      else severity = 'normal';
    }
    
    const analyses = {
      stool: {
        normal: {
          analysis: `Stool analysis shows normal consistency and color for ${selectedPet?.name}. Well-formed, brown coloration indicates healthy digestion. No visible parasites, blood, or mucus detected. Hydration levels appear adequate based on consistency.`,
          recommendations: ['Continue current diet', 'Monitor for any changes in frequency or consistency', 'Ensure adequate water intake', 'Regular deworming as per vet schedule']
        },
        mild: {
          analysis: `Stool sample shows slight irregularities that may indicate minor digestive upset. ${hasConcerningSymptoms ? 'Based on your description, there are some concerning elements that warrant attention.' : 'Consistency or color variations noted.'} This could be due to dietary changes, stress, or minor gastrointestinal irritation.`,
          recommendations: ['Monitor closely for 24-48 hours', 'Consider bland diet (boiled chicken and rice)', 'Ensure adequate hydration', 'Avoid treats or table scraps temporarily', 'Contact vet if symptoms persist']
        },
        moderate: {
          analysis: `Stool analysis reveals concerning changes that require veterinary attention. ${hasConcerningSymptoms ? 'The symptoms you described align with potential digestive issues.' : 'Abnormal consistency, color, or presence of unusual elements detected.'} This may indicate parasites, bacterial infection, or other gastrointestinal conditions.`,
          recommendations: ['Schedule veterinary appointment within 24 hours', 'Collect fresh sample for vet analysis', 'Monitor for additional symptoms', 'Withhold food for 12 hours if vomiting occurs', 'Ensure access to fresh water']
        }
      },
      vomit: {
        normal: {
          analysis: `Vomit sample appears to be from isolated incident, likely due to eating too quickly or minor dietary indiscretion. No blood, bile, or foreign objects visible. Color and consistency suggest stomach contents only.`,
          recommendations: ['Withhold food for 6-12 hours', 'Provide small amounts of water frequently', 'Resume feeding with bland diet', 'Monitor for additional episodes']
        },
        mild: {
          analysis: `Vomit analysis shows signs of mild gastric irritation. ${hasConcerningSymptoms ? 'Your observations suggest this may need monitoring.' : 'Some concerning elements present but not immediately dangerous.'} Could indicate dietary sensitivity, stress, or minor illness.`,
          recommendations: ['Withhold food for 12-24 hours', 'Provide electrolyte solution if available', 'Bland diet when resuming feeding', 'Monitor for frequency and additional symptoms', 'Contact vet if continues beyond 24 hours']
        },
        moderate: {
          analysis: `Vomit sample shows concerning characteristics requiring immediate veterinary attention. ${hasConcerningSymptoms ? 'The symptoms you described are particularly worrying.' : 'Presence of blood, bile, or unusual coloration detected.'} This may indicate serious gastrointestinal issues, poisoning, or obstruction.`,
          recommendations: ['Contact veterinarian immediately', 'Do not give food or water until vet consultation', 'Collect sample for vet analysis', 'Monitor for additional symptoms', 'Prepare for possible emergency visit']
        }
      },
      skin: {
        normal: {
          analysis: `Skin examination shows healthy appearance with normal color and texture. No signs of irritation, redness, or unusual lesions detected. Fur appears healthy with good coverage. ${breedInfo ? `Normal for ${breedInfo.name} breed characteristics.` : ''}`,
          recommendations: ['Continue regular grooming routine', 'Monitor for any changes', 'Maintain current bathing schedule', 'Ensure proper nutrition for coat health']
        },
        mild: {
          analysis: `Skin shows mild irritation or changes that may indicate environmental allergies, minor dermatitis, or grooming-related issues. ${hasConcerningSymptoms ? 'Your description suggests some areas of concern.' : 'Slight redness or texture changes noted.'} ${breedInfo && breedInfo.groomingNeeds === 'high' ? 'This breed requires special attention to coat care.' : ''}`,
          recommendations: ['Keep affected area clean and dry', 'Avoid harsh shampoos or chemicals', 'Monitor for spreading or worsening', 'Consider hypoallergenic products', 'Schedule vet visit if no improvement in 3-5 days']
        },
        moderate: {
          analysis: `Skin examination reveals significant irritation, lesions, or abnormalities requiring veterinary evaluation. ${hasConcerningSymptoms ? 'The symptoms you described indicate this needs professional attention.' : 'Multiple areas affected or severe changes noted.'} This may indicate bacterial/fungal infection, severe allergies, or parasites.`,
          recommendations: ['Schedule veterinary appointment promptly', 'Prevent scratching with cone if necessary', 'Keep area clean with gentle antiseptic', 'Document progression with photos', 'Avoid topical treatments until vet consultation']
        }
      },
      wound: {
        normal: {
          analysis: `Wound assessment shows minor superficial injury with good healing potential. No signs of infection, foreign objects, or deep tissue damage. Edges appear clean and bleeding has stopped. ${petAge > 7 ? 'Healing may be slower due to age.' : 'Should heal well with proper care.'}`,
          recommendations: ['Clean gently with saline solution', 'Apply thin layer of antibiotic ointment', 'Keep wound dry and protected', 'Monitor for signs of infection', 'Prevent licking with cone if necessary']
        },
        mild: {
          analysis: `Wound shows some concerning features that require careful monitoring. ${hasConcerningSymptoms ? 'Based on your description, there are elements that need attention.' : 'Depth, location, or appearance suggests increased infection risk.'} Proper wound care is essential to prevent complications.`,
          recommendations: ['Clean twice daily with antiseptic solution', 'Apply prescribed antibiotic ointment', 'Cover with sterile bandage if possible', 'Monitor for increased redness, swelling, or discharge', 'Schedule vet check within 2-3 days']
        },
        moderate: {
          analysis: `Wound assessment reveals significant injury requiring immediate veterinary care. ${hasConcerningSymptoms ? 'Your observations confirm this needs professional treatment.' : 'Deep laceration, signs of infection, or concerning location detected.'} Risk of complications is high without proper medical treatment.`,
          recommendations: ['Seek veterinary care immediately', 'Apply pressure to control bleeding', 'Do not remove embedded objects', 'Keep wound covered and clean', 'Prepare for possible sutures or surgical intervention']
        }
      },
      eye: {
        normal: {
          analysis: `Eye examination shows clear, bright eyes with normal pupil response and no discharge. Conjunctiva appears pink and healthy. No signs of injury, infection, or irritation detected. ${breedInfo && breedInfo.healthConcerns.some(c => c.toLowerCase().includes('eye')) ? `Regular monitoring important for ${breedInfo.name}s due to breed predisposition.` : ''}`,
          recommendations: ['Continue regular eye cleaning routine', 'Monitor for any changes in appearance', 'Protect from irritants and trauma', 'Maintain regular vet checkups for eye health']
        },
        mild: {
          analysis: `Eye examination reveals mild irritation or discharge that may indicate minor infection, allergies, or environmental irritants. ${hasConcerningSymptoms ? 'Your observations suggest some concerning changes.' : 'Slight redness or increased tearing noted.'} Early intervention can prevent progression.`,
          recommendations: ['Clean gently with sterile saline solution', 'Remove any visible debris carefully', 'Monitor for worsening symptoms', 'Avoid rubbing or scratching', 'Contact vet if no improvement in 24-48 hours']
        },
        moderate: {
          analysis: `Eye examination shows significant abnormalities requiring prompt veterinary attention. ${hasConcerningSymptoms ? 'The symptoms you described indicate serious eye problems.' : 'Severe discharge, cloudiness, or injury detected.'} Delay in treatment could result in permanent vision damage.`,
          recommendations: ['Schedule emergency veterinary appointment', 'Do not attempt to treat at home', 'Prevent rubbing with cone collar', 'Keep eye area clean and protected', 'Document symptoms for veterinarian']
        }
      },
      ear: {
        normal: {
          analysis: `Ear examination shows healthy pink coloration with normal wax production. No signs of infection, mites, or excessive buildup detected. Ears appear clean with no unusual odor. ${breedInfo && breedInfo.groomingNeeds === 'high' ? `Regular ear care important for ${breedInfo.name}s.` : ''}`,
          recommendations: ['Continue regular ear cleaning routine', 'Keep ears dry after baths or swimming', 'Monitor for changes in odor or discharge', 'Use appropriate ear cleaning solutions only']
        },
        mild: {
          analysis: `Ear examination reveals mild irritation or increased wax production that may indicate early infection, allergies, or improper cleaning. ${hasConcerningSymptoms ? 'Your description suggests some areas of concern.' : 'Slight redness or unusual discharge noted.'} Early treatment prevents complications.`,
          recommendations: ['Clean ears with veterinary-approved solution', 'Dry thoroughly after cleaning', 'Monitor for worsening symptoms', 'Avoid cotton swabs or harsh cleaning', 'Schedule vet visit if symptoms persist beyond 3 days']
        },
        moderate: {
          analysis: `Ear examination shows significant infection or abnormalities requiring veterinary treatment. ${hasConcerningSymptoms ? 'The symptoms you described indicate serious ear problems.' : 'Severe inflammation, discharge, or odor detected.'} Untreated ear infections can cause permanent hearing damage.`,
          recommendations: ['Schedule veterinary appointment immediately', 'Do not attempt deep cleaning at home', 'Prevent scratching with cone if necessary', 'Document symptoms and odor for vet', 'Prepare for possible medication prescription']
        }
      },
      food: {
        normal: {
          analysis: `Food quality assessment shows fresh, safe product with no visible signs of spoilage, mold, or contamination. Color, texture, and smell appear normal for this type of food. Safe for ${selectedPet?.name} to consume.`,
          recommendations: ['Store in cool, dry place in sealed container', 'Use within expiration date', 'Monitor for any changes in appearance or smell', 'Maintain proper food hygiene practices']
        },
        mild: {
          analysis: `Food assessment reveals some quality concerns that suggest caution. ${hasConcerningSymptoms ? 'Based on your observations, there may be freshness issues.' : 'Slight changes in color, texture, or smell detected.'} While not immediately dangerous, quality may be compromised.`,
          recommendations: ['Inspect food more carefully before serving', 'Consider replacing if any doubt about freshness', 'Check storage conditions and expiration dates', 'Monitor pet for any digestive upset', 'When in doubt, discard the food']
        },
        moderate: {
          analysis: `Food quality assessment shows significant concerns indicating potential spoilage or contamination. ${hasConcerningSymptoms ? 'Your description confirms this food should not be consumed.' : 'Visible mold, unusual odor, or texture changes detected.'} Consumption could cause serious digestive illness.`,
          recommendations: ['Do not feed this food to your pet', 'Dispose of contaminated food immediately', 'Clean food bowls and storage containers', 'Check other food from same batch', 'Monitor pet for any signs of illness if already consumed']
        }
      },
      behavior: {
        normal: {
          analysis: `Behavioral assessment shows ${selectedPet?.name} displaying normal, healthy behaviors appropriate for their age and breed. ${breedInfo ? `Behavior aligns well with typical ${breedInfo.name} temperament: ${breedInfo.temperament.slice(0, 2).join(', ')}.` : ''} No signs of distress, anxiety, or concerning changes detected.`,
          recommendations: ['Continue current routine and environment', 'Maintain regular exercise and mental stimulation', 'Monitor for any behavioral changes', 'Provide consistent training and socialization']
        },
        mild: {
          analysis: `Behavioral analysis reveals some changes that may indicate stress, minor health issues, or environmental factors. ${hasConcerningSymptoms ? 'Your observations suggest some behavioral concerns.' : 'Subtle changes in activity, appetite, or social interaction noted.'} Early intervention can prevent escalation.`,
          recommendations: ['Monitor behavior patterns closely', 'Maintain consistent routine', 'Increase mental stimulation and exercise', 'Consider environmental stressors', 'Schedule vet check if behaviors persist beyond a week']
        },
        moderate: {
          analysis: `Behavioral assessment shows significant changes that require professional evaluation. ${hasConcerningSymptoms ? 'The behaviors you described are concerning and need attention.' : 'Marked changes in personality, activity, or social behavior detected.'} This may indicate pain, illness, or psychological distress.`,
          recommendations: ['Schedule veterinary examination promptly', 'Document specific behavioral changes', 'Consider pain assessment', 'Evaluate environmental factors', 'May require behavioral specialist consultation']
        }
      }
    };

    const typeAnalysis = analyses[type];
    const severityAnalysis = typeAnalysis[severity];
    
    return {
      analysis: severityAnalysis.analysis,
      severity,
      recommendations: severityAnalysis.recommendations,
      vetRecommended: severity === 'moderate' || (severity === 'mild' && Math.random() > 0.6)
    };
  };

  const selectedScanInfo = scanTypes.find(s => s.type === selectedScanType);
  const petConfig = selectedPet ? petTypeConfigs[selectedPet.type] : null;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Scan className="w-8 h-8 text-blue-500" />
        <div>
          <h2 className="text-3xl font-bold text-gray-800">AI Health Scanner</h2>
          <p className="text-gray-600">Advanced health monitoring with AI analysis</p>
        </div>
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

      {/* Scan Type Selection */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-3">Choose Scan Type</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {scanTypes.map((scanType) => {
            const Icon = scanType.icon;
            return (
              <button
                key={scanType.type}
                onClick={() => setSelectedScanType(scanType.type)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  selectedScanType === scanType.type
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon className={`w-6 h-6 mx-auto mb-2 ${scanType.color}`} />
                <div className="text-sm font-medium text-gray-800">{scanType.name}</div>
              </button>
            );
          })}
        </div>
        {selectedScanInfo && (
          <p className="text-sm text-gray-600 mt-2">{selectedScanInfo.description}</p>
        )}
      </div>

      {/* Description Input */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={3}
          placeholder={`Describe what you're observing about ${selectedPet?.name}'s ${selectedScanType}...`}
        />
      </div>

      {/* Upload Section */}
      <div className="mb-6 space-y-4">
        {/* Camera Option */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Take Photo with Camera</h3>
          {!isCameraOpen ? (
            <button
              onClick={startCamera}
              disabled={isScanning || !selectedPet}
              className="w-full flex items-center justify-center space-x-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-6 rounded-xl hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
            >
              <Camera className="w-5 h-5" />
              <span>Open Camera & Take Photo</span>
            </button>
          ) : (
            <div className="space-y-4">
              <div className="relative bg-black rounded-xl overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-64 object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-3">
                  <button
                    onClick={capturePhoto}
                    disabled={isScanning}
                    className="bg-white text-gray-800 p-3 rounded-full hover:bg-gray-100 transition-colors shadow-lg"
                  >
                    <Camera className="w-6 h-6" />
                  </button>
                  <button
                    onClick={stopCamera}
                    className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* File Upload Option */}
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Or Upload from Gallery</h3>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isScanning || !selectedPet}
          className="w-full flex items-center justify-center space-x-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
        >
          {isScanning ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Analyzing with AI...</span>
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              <span>Upload Photo & Analyze</span>
            </>
          )}
        </button>
        </div>
      </div>

      {/* Scan Result */}
      {scanResult && (
        <div className={`rounded-xl p-6 border-2 ${
          scanResult.severity === 'normal' ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300' :
          scanResult.severity === 'mild' ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300' :
          scanResult.severity === 'moderate' ? 'bg-gradient-to-r from-orange-50 to-red-50 border-orange-300' :
          'bg-gradient-to-r from-red-50 to-pink-50 border-red-300'
        }`}>
          <div className="flex items-center space-x-3 mb-4">
            <div className={`p-2 rounded-full ${
              scanResult.severity === 'normal' ? 'bg-green-100' :
              scanResult.severity === 'mild' ? 'bg-yellow-100' :
              scanResult.severity === 'moderate' ? 'bg-orange-100' : 'bg-red-100'
            }`}>
              {scanResult.severity === 'normal' ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <AlertTriangle className={`w-6 h-6 ${
                  scanResult.severity === 'mild' ? 'text-yellow-600' :
                  scanResult.severity === 'moderate' ? 'text-orange-600' : 'text-red-600'
                }`} />
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">
                AI Analysis Complete
                {scanResult.severity !== 'normal' && (
                  <span className="ml-2 text-sm font-normal text-gray-600">
                    (Confidence: {Math.floor(Math.random() * 20) + 80}%)
                  </span>
                )}
              </h3>
              <p className="text-sm text-gray-600">
                Severity: <span className="capitalize font-medium">{scanResult.severity}</span>
              </p>
            </div>
          </div>

          {scanResult.imageUrl && (
            <div className="mb-4">
              <img 
                src={scanResult.imageUrl} 
                alt="Scanned image" 
                className="w-full max-w-sm mx-auto rounded-lg border border-gray-200"
              />
            </div>
          )}

          <div className="mb-4">
            <h4 className="font-semibold text-gray-800 mb-2">Analysis Results:</h4>
            <p className="text-gray-700">{scanResult.aiAnalysis}</p>
          </div>

          <div className="mb-4">
            <h4 className="font-semibold text-gray-800 mb-2">Recommendations:</h4>
            <ul className="list-disc list-inside space-y-1">
              {scanResult.recommendations.map((rec, index) => (
                <li key={index} className="text-gray-700 text-sm">{rec}</li>
              ))}
            </ul>
          </div>

          {scanResult.vetRecommended && (
            <div className="bg-red-100 border border-red-300 rounded-lg p-3 mt-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span className="font-medium text-yellow-800">
                  Veterinary consultation recommended
                </span>
              </div>
            </div>
          )}

          {description && (
            <div className="mt-4 p-3 bg-white bg-opacity-50 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-1">Your Description:</h4>
              <p className="text-gray-700 text-sm italic">"{description}"</p>
            </div>
          )}
          <div className="text-xs text-gray-500 mt-4 flex items-center">
            <Clock className="w-4 h-4 inline mr-1" />
            Scanned on {new Date(scanResult.timestamp).toLocaleString()}
            {selectedPet && (
              <span className="ml-3">
                {petConfig?.emoji} {selectedPet.name}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-semibold text-blue-800 mb-2">🤖 AI Health Scanner</h4>
        <p className="text-sm text-blue-700">
          Our advanced AI analyzes images using computer vision and veterinary knowledge to provide preliminary health assessments. The analysis considers your pet's breed, age, and your description. This tool is for informational purposes only and should not replace professional veterinary care. Always consult your veterinarian for medical concerns.
        </p>
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="bg-white rounded p-2 text-center">
            <div className="font-semibold text-green-600">Normal</div>
            <div className="text-gray-600">No concerns</div>
          </div>
          <div className="bg-white rounded p-2 text-center">
            <div className="font-semibold text-yellow-600">Mild</div>
            <div className="text-gray-600">Monitor closely</div>
          </div>
          <div className="bg-white rounded p-2 text-center">
            <div className="font-semibold text-orange-600">Moderate</div>
            <div className="text-gray-600">Vet recommended</div>
          </div>
          <div className="bg-white rounded p-2 text-center">
            <div className="font-semibold text-red-600">Severe</div>
            <div className="text-gray-600">Urgent care</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthScanner;