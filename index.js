import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI(
  {
    apiKey: process.env.GEMINI_API_KEY
  });

const app = express();
const upload = multer();
const geminiModel = 'gemini-2.5-flash';

app.use(express.json());
const PORT = process.env.PORT; 


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Endpoint to generate text using Gemini Flash model
app.post('/generate-text', async (req, res) => {
  const { prompt } = req.body;

  try {
    const response = await ai.models.generateContent({
      model: geminiModel,
      contents : prompt
    }); 
    
    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Error generating text:', error);
    res.status(500).json({ error: 'Failed to generate text' });
  }
});

// Endpoint to generate text from uploaded image
app.post('/generate-from-image', upload.single('image'), async (req, res) => {
  const { prompt } = req.body;
  
  if (!req.file) {
    return res.status(400).json({ error: 'Tidak ada gambar yang diunggah!' });
  }
  const base64Image = req.file.buffer.toString("base64");

  try {
    const response = await ai.models.generateContent({
      model: geminiModel,
      contents: [
            { text: prompt,type : "text" },
            { inlineData: { mimeType: req.file.mimetype, data: base64Image } }
      ]
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    console.error('Error generating text from image:', error);
    res.status(500).json({ error: 'Failed to generate text from image' });
  }
});

// Endpoint to generate text from uploaded document
app.post('/generate-from-document', upload.single('document'), async (req, res) => {
 const { prompt } = req.body;
 
 if (!req.file) {
   return res.status(400).json({ error: 'No document uploaded!' });
 }
 const base64Document = req.file.buffer.toString("base64");
 try {
   const response = await ai.models.generateContent({
     model: geminiModel,
     contents: [
           { text: prompt, type: "text" },
           { inlineData: { mimeType: req.file.mimetype, data: base64Document } }
     ]
   });
   res.status(200).json({ result: response.text });
 } catch (error) {
   console.error('Error generating text from document:', error);
   res.status(500).json({ error: 'Failed to generate text from document' });
 }
});

// endpoint to generate text from uploaded audio
app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
 const { prompt } = req.body;

 if (!req.file) {
   return res.status(400).json({ error: 'No audio file uploaded!' });
 }
 const base64Audio = req.file.buffer.toString("base64");

 try {
   const response = await ai.models.generateContent({
     model: geminiModel,
     contents: [
           { text: prompt, type: "text" },
           { inlineData: { mimeType: req.file.mimetype, data: base64Audio } }
     ]
   });

   res.status(200).json({ result: response.text });
 } catch (error) {
   console.error('Error generating text from audio:', error);
   res.status(500).json({ error: 'Failed to generate text from audio' });
 }

});

// Serve static files (for testing purposes)
app.use(express.static('public'));