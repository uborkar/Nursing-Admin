import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Save } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';

const HomeContentEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getHomeContents, updateHomeContent } = useFirebase();
  
  const [formData, setFormData] = useState({
    title: '',
    imageUrl: '',
    testsCount: 0,
    createdDate: '',
    plan: '',
    discountPlan: ''
  });
  
  const [isFree, setIsFree] = useState(false);
  const [selectedSampleImage, setSelectedSampleImage] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Sample images (same as AddHomeContent)
  const sampleImages = [
    {
      id: 'brain',
      url: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop',
      alt: 'Brain anatomy'
    },
    {
      id: 'sample2',
      url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=300&h=200&fit=crop',
      alt: 'Medical equipment'
    },
    {
      id: 'nurse',
      url: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=300&h=200&fit=crop',
      alt: 'Nurse with mask'
    },
    {
      id: 'surgery',
      url: 'https://images.unsplash.com/photo-1551190822-a9333d879b1f?w=300&h=200&fit=crop',
      alt: 'Surgery room'
    },
    {
      id: 'typing',
      url: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=300&h=200&fit=crop',
      alt: 'Medical typing'
    }
  ];

  useEffect(() => {
    if (id) {
      loadContent();
    }
  }, [id]);

  const loadContent = async () => {
    try {
      setInitialLoading(true);
      const contents = await getHomeContents();
      const content = contents.find(c => c.id === id);
      
      if (content) {
        let createdDateFormatted;
        try {
          if (content.createdAt) {
            createdDateFormatted = new Date(content.createdAt).toISOString().split('T')[0];
          } else {
            createdDateFormatted = new Date().toISOString().split('T')[0];
          }
        } catch (dateError) {
          createdDateFormatted = new Date().toISOString().split('T')[0];
        }

        const planValue = content.plan || '';
        const isFreeValue = planValue.toLowerCase() === 'free' || planValue === '';
        
        setFormData({
          title: content.title || '',
          imageUrl: content.imageUrl || '',
          testsCount: content.testsCount || 0,
          createdDate: createdDateFormatted,
          plan: isFreeValue ? '' : planValue,
          discountPlan: content.discountPlan || ''
        });
        
        setIsFree(isFreeValue);
        
        // Check if current image is one of the sample images
        const matchingSample = sampleImages.find(img => img.url === content.imageUrl);
        if (matchingSample) {
          setSelectedSampleImage(matchingSample.url);
        }
      } else {
        toast.error('Content not found');
        navigate('/home');
      }
    } catch (error) {
      console.error('Error loading content:', error);
      toast.error(`Error loading content: ${error.message}`);
      navigate('/home');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSampleImageSelect = (imageUrl) => {
    setSelectedSampleImage(imageUrl);
    setFormData(prev => ({
      ...prev,
      imageUrl
    }));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      handleFileUpload(imageFile);
    }
  };

  const handleFileUpload = (file) => {
    if (file && file.type.startsWith('image/')) {
      // Create a URL for preview (in real app, you'd upload to Firebase Storage)
      const imageUrl = URL.createObjectURL(file);
      setFormData(prev => ({
        ...prev,
        imageUrl
      }));
      setSelectedSampleImage('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    try {
      setLoading(true);
      
      const contentData = {
        title: formData.title,
        imageUrl: formData.imageUrl || sampleImages[0].url,
        testsCount: parseInt(formData.testsCount) || 0,
        plan: isFree ? 'Free' : formData.plan || '',
        discountPlan: formData.discountPlan || '',
        createdAt: new Date(formData.createdDate).toISOString(),
        updatedAt: new Date().toISOString()
      };

      await updateHomeContent(id, contentData);
      toast.success('Content updated successfully!');
      navigate('/home');
    } catch (error) {
      console.error('Error updating content:', error);
      toast.error('Error updating content. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/home')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">Edit Content</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Content Details</h2>
          
          {/* Upload Image Section */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Image *
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragOver 
                  ? 'border-blue-400 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="mx-auto w-12 h-12 text-gray-400 mb-4">
                <Upload className="w-full h-full" />
              </div>
              <div className="text-gray-600">
                <label className="cursor-pointer text-blue-600 hover:text-blue-700">
                  Click to upload
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e.target.files[0])}
                  />
                </label>
                {' '}or drag and drop
              </div>
              <p className="text-sm text-gray-500 mt-1">
                PNG, JPG, GIF up to 10MB
              </p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="input w-full"
                placeholder="Enter content title..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Plan Amount
              </label>
              <div className="space-y-3">
                <input
                  type="text"
                  name="plan"
                  value={formData.plan}
                  onChange={handleInputChange}
                  className="input w-full"
                  placeholder="Enter amount (e.g., 50 rs, 100 rs)"
                  disabled={isFree}
                />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFree}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setIsFree(checked);
                      if (checked) {
                        setFormData(prev => ({ ...prev, plan: '' }));
                      }
                    }}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 font-medium">Free</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount Plan
              </label>
              <input
                type="text"
                name="discountPlan"
                value={formData.discountPlan}
                onChange={handleInputChange}
                className="input w-full"
                placeholder="Enter discount plan (e.g., 10% off, Festive offer)..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Created Date
              </label>
              <input
                type="date"
                name="createdDate"
                value={formData.createdDate}
                onChange={handleInputChange}
                className="input w-full"
              />
            </div>
          </div>

          {/* Image Preview */}
          {formData.imageUrl && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Image
              </label>
              <div className="relative inline-block">
                <img
                  src={formData.imageUrl}
                  alt="Preview"
                  className="w-32 h-20 object-cover rounded-lg border"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({ ...prev, imageUrl: '' }));
                    setSelectedSampleImage('');
                  }}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/home')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Updating...' : 'Update Content'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HomeContentEdit;