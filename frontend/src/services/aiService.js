import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const analyzeImageWithAI = async (imageFile) => {
  try {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await axios.post(`${BACKEND_URL}/api/ai/analyze-issue`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data;
  } catch (error) {
    if (error.response?.status === 503 && error.response?.data?.fallback) {
      console.warn('AI Service is busy, using fallback data');
      return {
        ...error.response.data.fallback,
        isFallback: true,
        message: error.response.data.message
      };
    }
    console.error('Error analyzing image with AI:', error);
    throw error;
  }
};
