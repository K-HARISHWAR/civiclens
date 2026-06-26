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
    const primaryModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
    const fallbackModelsEnv = process.env.GEMINI_FALLBACK_MODELS;
    const fallbackModels = fallbackModelsEnv ? fallbackModelsEnv.split(',').map(m => m.trim()) : [];
    
    const modelsToTry = [primaryModel, ...fallbackModels];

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

    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    
    let successfulResponse = null;
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    for (const model of modelsToTry) {
      let retries = 1;
      let modelSuccess = false;

      while (retries >= 0 && !modelSuccess) {
        try {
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
          
          successfulResponse = response.text;
          modelSuccess = true;
          break; // success
        } catch (error) {
          if (error.status === 503) {
            if (retries > 0) {
              console.log(`Gemini model ${model} busy (503), retrying...`);
              await delay(1000); // brief wait
              retries--;
            } else {
              console.log(`Gemini model ${model} busy (503), moving to next fallback...`);
              break; // exit while loop, move to next model
            }
          } else {
            console.error(`Gemini model ${model} failed with error (status: ${error.status || 'unknown'}).`);
            break; 
          }
        }
      }

      if (modelSuccess) {
        break;
      }
    }

    if (!successfulResponse) {
      console.log('AI analysis failed after all models.');
      return res.status(503).json({
        success: false,
        message: "AI service is temporarily busy. Please try again later or fill the report manually.",
        fallback: {
          category: "Other",
          severity: "Medium",
          description: "AI analysis is temporarily unavailable. Please enter the issue details manually.",
          recommendedDepartment: "General Civic Department",
          citizenSafetyTip: "Please stay cautious near the reported area."
        }
      });
    }

    let rawText = successfulResponse;
    
    // Clean up markdown fences if present
    if (rawText.startsWith('```json')) {
      rawText = rawText.replace(/```json\n?/, '').replace(/\n?```/, '');
    } else if (rawText.startsWith('```')) {
      rawText = rawText.replace(/```\n?/, '').replace(/\n?```/, '');
    }

    try {
      const parsedJson = JSON.parse(rawText.trim());
      res.json({
        success: true,
        ...parsedJson
      });
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', rawText);
      res.json({
        success: true,
        aiParsed: false,
        category: 'Other',
        severity: 'Medium',
        description: 'AI response could not be parsed. Please edit the details manually.',
        recommendedDepartment: 'General Civic Department',
        citizenSafetyTip: 'Please stay cautious near the reported area.'
      });
    }

  } catch (error) {
    console.error('Error analyzing image:', error.message || error);
    res.status(500).json({ error: 'Failed to analyze image' });
  }
});

module.exports = router;
