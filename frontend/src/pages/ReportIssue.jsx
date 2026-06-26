import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, Upload, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { analyzeImageWithAI } from '../services/aiService';
import { reportService } from '../services/reportService';
import { authService } from '../services/authService';
import { CATEGORIES, SEVERITIES } from '../utils/constants';

const ReportIssue = () => {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    category: '',
    severity: '',
    description: '',
    recommendedDepartment: '',
    citizenSafetyTip: '',
    address: '',
    latitude: null,
    longitude: null
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Image size should be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleAnalyzeAI = async () => {
    if (!imageFile) {
      setError('Please select an image first');
      return;
    }

    setIsAnalyzing(true);
    setError('');

    try {
      const aiResult = await analyzeImageWithAI(imageFile);
      
      if (aiResult.isFallback) {
        setError(aiResult.message || 'AI is temporarily busy. You can fill the details manually or try again.');
      } else if (aiResult.aiParsed === false) {
        setError('AI response could not be parsed. Please edit the details manually.');
      }

      setFormData(prev => ({
        ...prev,
        category: aiResult.category || CATEGORIES[CATEGORIES.length - 1], // default to Other
        severity: aiResult.severity || 'Medium',
        description: aiResult.description || '',
        recommendedDepartment: aiResult.recommendedDepartment || '',
        citizenSafetyTip: aiResult.citizenSafetyTip || ''
      }));
    } catch (err) {
      setError('AI Analysis failed. You can still fill the details manually.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }));
          
          // Optional: Reverse geocoding using a free API
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await response.json();
            if (data && data.display_name) {
              setFormData(prev => ({ ...prev, address: data.display_name }));
            }
          } catch (err) {
            console.error("Reverse geocoding failed", err);
            setFormData(prev => ({ ...prev, address: `${lat.toFixed(4)}, ${lng.toFixed(4)}` }));
          }
        },
        (error) => {
          setError('Location permission denied or unavailable. Please enter address manually.');
        }
      );
    } else {
      setError('Geolocation is not supported by your browser.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setError('Please upload an image of the issue.');
      return;
    }
    if (!formData.category || !formData.severity || !formData.address) {
      setError('Please fill in all required fields (Category, Severity, Address).');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const user = await authService.getCurrentUser();
      const reportData = {
        ...formData,
        userId: user?.id || 'anonymous',
        userName: user?.user_metadata?.name || user?.email || 'Anonymous Citizen',
        status: 'Reported',
        upvotes: 0,
        verifiedBy: []
      };

      const report = await reportService.createReport(reportData, imageFile, user);
      setSuccess('Report submitted successfully!');
      
      // Navigate to details page after brief delay
      setTimeout(() => {
        navigate(`/report/${report.id}`);
      }, 1500);

    } catch (err) {
      setError('Failed to submit report. Please try again.');
      console.error(err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Report a Civic Issue</h1>
        <p className="text-gray-500">Help us identify and fix problems in your community.</p>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-md flex items-start">
          <AlertCircle className="w-5 h-5 text-red-500 mr-2 mt-0.5" />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6 rounded-md flex items-start">
          <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-0.5" />
          <span className="text-sm text-green-700">{success}</span>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="md:flex">
          {/* Left Column - Image Upload */}
          <div className="md:w-1/2 p-6 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <Camera className="w-5 h-5 mr-2 text-blue-600" />
              1. Upload Photo
            </h2>
            
            <div 
              className="border-2 border-dashed border-gray-300 rounded-xl bg-white h-64 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors relative overflow-hidden"
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-6">
                  <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700 mb-1">Click to upload image</p>
                  <p className="text-xs text-gray-500">JPG, PNG (Max 5MB)</p>
                </div>
              )}
            </div>
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleImageChange}
            />

            <button
              type="button"
              onClick={handleAnalyzeAI}
              disabled={!imageFile || isAnalyzing}
              className={`w-full mt-4 flex items-center justify-center py-3 rounded-lg font-medium transition-all ${
                !imageFile ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 
                isAnalyzing ? 'bg-blue-100 text-blue-800' : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-md'
              }`}
            >
              {isAnalyzing ? (
                <><Loader className="w-5 h-5 mr-2 animate-spin" /> Analyzing with Gemini AI...</>
              ) : (
                <><span className="mr-2">✨</span> Analyze with AI</>
              )}
            </button>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Our AI will automatically identify the issue category, severity, and provide details.
            </p>
          </div>

          {/* Right Column - Details Form */}
          <div className="md:w-1/2 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">2. Issue Details</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select 
                    name="category" 
                    value={formData.category} 
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    required
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Severity *</label>
                  <select 
                    name="severity" 
                    value={formData.severity} 
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                    required
                  >
                    <option value="">Select Severity</option>
                    {SEVERITIES.map(sev => <option key={sev} value={sev}>{sev}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none"
                  placeholder="Describe the issue briefly..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Recommended Department</label>
                <input
                  type="text"
                  name="recommendedDepartment"
                  value={formData.recommendedDepartment}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="e.g. Road Maintenance"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Citizen Safety Tip</label>
                <input
                  type="text"
                  name="citizenSafetyTip"
                  value={formData.citizenSafetyTip}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  placeholder="e.g. Avoid the left lane"
                />
              </div>

              <div className="pt-2 border-t border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">Location Address *</label>
                  <button 
                    type="button" 
                    onClick={handleGetLocation}
                    className="text-xs flex items-center text-blue-600 hover:text-blue-800 font-medium"
                  >
                    <MapPin className="w-3 h-3 mr-1" /> Use My Location
                  </button>
                </div>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm mb-1"
                  placeholder="Enter street address or use location button"
                  required
                />
                {(formData.latitude && formData.longitude) && (
                  <p className="text-xs text-gray-500">
                    Coordinates: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                  </p>
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 rounded-lg font-bold text-white transition-all ${
                    isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
                  }`}
                >
                  {isSubmitting ? 'Submitting Report...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportIssue;
