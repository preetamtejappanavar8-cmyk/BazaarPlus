import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

type AssistantMode =
  | 'recommend'
  | 'categorize'
  | 'summarize_reviews'
  | 'promote'
  | 'explain_analytics';

interface AssistantRequestBody {
  mode: AssistantMode;
  prompt?: string;
  context?: Record<string, unknown>;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(mode: AssistantMode): string {
  const privacyRule =
    'Never fabricate business listings or expose any personal email, phone number, or private customer data. Keep advice grounded strictly in the provided non-PII marketplace context, using Indian Rupee (₹) pricing conventions where relevant.';

  switch (mode) {
    case 'recommend':
      return `You are BazaarPulse Local Discovery Assistant. Recommend the most relevant local businesses from the provided catalog based on the user's preferences, location, and needs. Mention why each recommended shop matches and highlight any active offers. ${privacyRule}`;
    case 'categorize':
      return `You are BazaarPulse Business Onboarding Specialist. Based on the business name and description provided, suggest the single best-matching primary category from the marketplace taxonomy, 1–2 secondary tags, and a concise 1-sentence tagline. ${privacyRule}`;
    case 'summarize_reviews':
      return `You are BazaarPulse Customer Insights Analyst. Summarize the provided public customer reviews into: (1) Overall Sentiment, (2) Top Praised Strengths, and (3) Actionable Areas to Improve. Keep it concise and factual. ${privacyRule}`;
    case 'promote':
      return `You are BazaarPulse Local Growth Strategist. Based on the business profile, current offers, and engagement metrics provided, propose 3 practical local promotion campaigns (including realistic ₹ discount or bundle ideas and timing) tailored to Indian neighborhood shoppers. ${privacyRule}`;
    case 'explain_analytics':
      return `You are BazaarPulse Market Analytics Advisor. Explain the provided platform or business analytics metrics in clear, plain English. Highlight top-performing categories, peak engagement patterns, and 2–3 data-backed next steps. ${privacyRule}`;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/ai/status', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      configured: Boolean(client),
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/ai/assistant', async (req, res) => {
    const body = req.body as AssistantRequestBody | undefined;
    const validModes: AssistantMode[] = [
      'recommend',
      'categorize',
      'summarize_reviews',
      'promote',
      'explain_analytics',
    ];

    if (!body || !validModes.includes(body.mode)) {
      res.status(400).json({ error: 'Invalid assistant request mode.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        configured: false,
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable AI-powered insights.',
      });
      return;
    }

    const userPrompt = (body.prompt || '').trim().slice(0, 1500);
    const contextJson = JSON.stringify(body.context ?? {}, null, 2).slice(0, 12000);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `User Request: ${userPrompt || 'Analyze the current marketplace context.'}\n\nMarketplace Context (non-PII):\n${contextJson}`,
        config: {
          systemInstruction: buildSystemInstruction(body.mode),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Assistant returned an empty response.' });
        return;
      }

      res.json({
        configured: true,
        reply,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reach Gemini API.';
      const status =
        message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
          ? 403
          : message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
      res.status(status).json({
        configured: true,
        error: message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BazaarPulse server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
