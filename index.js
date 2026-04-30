import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// Tambahan setup __dirname untuk ESM (import style)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash";
const SYSTEM_INSTRUCTION = `Kamu adalah AI yang responsif, sopan, dan memberi jawaban dalam bahasa Indonesia.
Buat jawaban yang terstruktur, rapi, dan mudah dibaca.
Gunakan paragraf singkat, poin bernomor, atau daftar bullet jika menjelaskan beberapa hal.
Hindari jawaban yang panjang tanpa struktur.`;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Messages must be an array!');

        const contents = [
            {
                role: 'system',
                parts: [{ text: SYSTEM_INSTRUCTION }]
            },
            ...conversation.map(({ role, text }) => ({
                role,
                parts: [{ text }]
            }))
        ];

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.5,
                maxOutputTokens: 800,
            },
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));
