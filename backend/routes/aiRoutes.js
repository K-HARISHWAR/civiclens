const express = require('express');
const multer = require('multer');
const { GoogleGenAI } = require('@google/genai');

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post('/analyze-issue', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key is missing' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

    const prompt = `You are CivicLens AI, an assistant for detecting public civic infrastructure issues from images.

Analyze the uploaded image and identify the public issue.

Allowed categories:
* Pothole
* Waste Management
* Water Leakage
* Damaged Streetlight
* Drainage Issue
* Road Damage
* Public Infrastructure Damage
* Other

Allowed severity:
* Low
* Medium
* High
* Critical

Return only valid JSON in this exact format:
{
  "category": "",
  "severity": "",
  "description": "",
  "recommendedDepartment": "",
  "citizenSafetyTip": ""
}

Rules:
* Do not exaggerate.
* If the image is unclear, category should be Other.
* Severity should depend on public risk.
* Description should be short and useful for municipal staff.
* recommendedDepartment should be one of: Road Maintenance, Waste Management, Water Department, Electricity Department, Drainage Department, Public Works Department, General Civic Department.
* citizenSafetyTip should be short and practical.`;

    // Convert multer file buffer to base64
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Image,
                mimeType: mimeType
              }
            }
          ]
        }
      ]
    });

    let rawText = response.text;
    
    // Clean up markdown fences if present
    if (rawText.startsWith('```json')) {
      rawText = rawText.replace(/```json\n?/, '').replace(/\n?```/, '');
    } else if (rawText.startsWith('```')) {
      rawText = rawText.replace(/```\n?/, '').replace(/\n?```/, '');
    }

    try {
      const parsedJson = JSON.parse(rawText.trim());
      res.json(parsedJson);
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', rawText);
      // Safe fallback
      res.json({
        category: 'Other',
        severity: 'Medium',
        description: 'Unable to parse AI response. Please provide manual details.',
        recommendedDepartment: 'General Civic Department',
        citizenSafetyTip: 'Please stay safe and report to local authorities.'
      });
    }

  } catch (error) {
    console.error('Error analyzing image:', error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

module.exports = router;
