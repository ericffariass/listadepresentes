import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '20mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no ambiente do servidor.');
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

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
    return {
      status: 403,
      message:
        'Permissão negada ou chave de API inválida. Verifique sua GEMINI_API_KEY em Settings > Secrets.',
    };
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Cota excedida ou modelo disponível apenas para chaves com faturamento habilitado em Settings > Secrets.',
    };
  }
  if (lower.includes('404') || lower.includes('not_found')) {
    return {
      status: 404,
      message: `Modelo não encontrado ou indisponível: ${raw}`,
    };
  }
  return { status: 500, message: raw || 'Erro inesperado ao consultar o serviço de IA.' };
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// 1. Google Search Grounding for real gift ideas & store links (gemini-4-hydrogen)
app.post('/api/ai/gift-search', async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const budget = typeof req.body?.budget === 'string' ? req.body.budget.trim() : '';
    if (!query || query.length > 300) {
      res.status(400).json({ error: 'Informe uma busca válida (até 300 caracteres).' });
      return;
    }

    const ai = getGeminiClient();
    const prompt = `Você é um curador especialista em presentes de Natal no Brasil.
Busque na web opções reais e atuais para o pedido: "${query}"${budget ? ` (orçamento aproximado: ${budget})` : ''}.
Retorne um bloco JSON válido (entre \`\`\`json e \`\`\`) com um array de 4 sugestões objetivas no seguinte formato:
[
  {
    "title": "Nome específico do produto",
    "category": "Casa | Tech | Moda | Livros | Beleza | Gastronomia | Lazer | Outro",
    "estimatedPriceBrl": 250,
    "notes": "Por que é um ótimo presente de Natal (máx 140 chars)",
    "storeName": "Nome da loja ou marca",
    "buyUrl": "URL direta ou da loja encontrada na busca"
  }
]
Também inclua um parágrafo curto antes do JSON resumindo as dicas de prazo de entrega antes do dia 25 de dezembro.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const rawText = response.text ?? '';
    const jsonMatch =
      rawText.match(/```json\s*([\s\S]*?)\s*```/) || rawText.match(/(\[\s*\{[\s\S]*\}\s*\])/);

    let suggestions: Array<{
      title: string;
      category: string;
      estimatedPriceBrl: number;
      notes: string;
      storeName: string;
      buyUrl: string;
    }> = [];

    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        if (Array.isArray(parsed)) {
          suggestions = parsed.slice(0, 6).map((item) => ({
            title: String(item.title ?? 'Presente de Natal').slice(0, 120),
            category: String(item.category ?? 'Outro'),
            estimatedPriceBrl: Number(item.estimatedPriceBrl) || 0,
            notes: String(item.notes ?? '').slice(0, 300),
            storeName: String(item.storeName ?? 'Loja online'),
            buyUrl: String(item.buyUrl ?? ''),
          }));
        }
      } catch {
        // Ignore partial JSON parse failure and expose text + grounding links
      }
    }

    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.filter((c) => c.web?.uri)
        .map((c) => ({
          title: c.web?.title || c.web?.uri || 'Fonte na web',
          uri: c.web?.uri || '',
        })) ?? [];

    const summaryText = rawText.replace(/```json[\s\S]*?```/g, '').trim();

    res.json({
      summary: summaryText,
      suggestions,
      sources: groundingChunks,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 2. Fast Gift Structuring & Deadline Intelligence (gemini-3.1-flash-lite)
app.post('/api/ai/analyze-gift', async (req: Request, res: Response) => {
  try {
    const input = typeof req.body?.input === 'string' ? req.body.input.trim() : '';
    if (!input || input.length > 500) {
      res.status(400).json({ error: 'Informe uma descrição ou link válido.' });
      return;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: `Analise esta ideia ou link de presente de Natal e organize em português do Brasil: "${input}"`,
      config: {
        systemInstruction:
          'Categorize presentes exatamente em uma das opções: Casa, Tech, Moda, Livros, Beleza, Gastronomia, Lazer, Outro. Sugira uma nota curta carinhosa e uma estimativa realista de preço em BRL e data limite de compra (formato YYYY-MM-DD antes de 2026-12-24).',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Nome claro do presente (máx 80 chars)' },
            category: {
              type: Type.STRING,
              description: 'Uma de: Casa, Tech, Moda, Livros, Beleza, Gastronomia, Lazer, Outro',
            },
            priceBrl: { type: Type.NUMBER, description: 'Estimativa de preço em reais (número)' },
            notes: { type: Type.STRING, description: 'Observação ou sugestão de cor/tamanho (máx 180 chars)' },
            deadlineDate: { type: Type.STRING, description: 'Data limite sugerida YYYY-MM-DD (ex: 2026-12-18)' },
          },
          required: ['title', 'category', 'priceBrl', 'notes', 'deadlineDate'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 3. Personalized Christmas Card Message (gemini-3.1-flash-lite)
app.post('/api/ai/card-message', async (req: Request, res: Response) => {
  try {
    const giftTitle = typeof req.body?.giftTitle === 'string' ? req.body.giftTitle.trim() : '';
    const giverName = typeof req.body?.giverName === 'string' ? req.body.giverName.trim() : '';
    const recipientName =
      typeof req.body?.recipientName === 'string' ? req.body.recipientName.trim() : 'pessoa querida';
    const tone = typeof req.body?.tone === 'string' ? req.body.tone.trim() : 'afetuoso';

    if (!giftTitle || !giverName) {
      res.status(400).json({ error: 'Informe o presente e o nome de quem vai presentear.' });
      return;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: `Escreva uma dedicatória curta e elegante de Natal (máximo 3 frases, sem clichês exagerados) em português do Brasil.
Presente: ${giftTitle}
De: ${giverName}
Para: ${recipientName}
Tom desejado: ${tone}`,
    });

    res.json({ message: (response.text ?? '').trim() });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 4. High-Quality Image Generation (gemini-3-pro-image-preview with 1K, 2K, 4K)
app.post('/api/ai/generate-image', async (req: Request, res: Response) => {
  try {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const imageSize = ['1K', '2K', '4K'].includes(req.body?.imageSize) ? req.body.imageSize : '1K';
    const aspectRatio = ['1:1', '3:4', '4:3', '9:16', '16:9'].includes(req.body?.aspectRatio)
      ? req.body.aspectRatio
      : '4:3';

    if (!prompt || prompt.length > 600) {
      res.status(400).json({ error: 'Informe uma descrição válida para a imagem.' });
      return;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize,
        },
      },
    });

    let imageDataUrl: string | null = null;
    let textNote = '';

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType ?? 'image/png';
        imageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        textNote += part.text;
      }
    }

    if (!imageDataUrl) {
      res.status(502).json({ error: 'Nenhuma imagem foi retornada pelo modelo.' });
      return;
    }

    res.json({ imageDataUrl, textNote, imageSize, aspectRatio });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// 5. Animate Uploaded Photo into Christmas Video (gemini-omni-1.2-flash via Interactions API)
app.post('/api/ai/animate-video', async (req: Request, res: Response) => {
  try {
    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64 : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'image/jpeg';
    const prompt =
      typeof req.body?.prompt === 'string' && req.body.prompt.trim()
        ? req.body.prompt.trim()
        : 'Neve suave caindo lentamente com luzes natalinas douradas cintilando ao redor, movimento sutil de câmera.';
    const aspectRatio = req.body?.aspectRatio === '9:16' ? '9:16' : '16:9';

    if (!imageBase64) {
      res.status(400).json({ error: 'Envie uma foto para animar em vídeo.' });
      return;
    }

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    const ai = getGeminiClient();

    const interaction = await ai.interactions.create(
      {
        model: 'gemini-omni-1.2-flash',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: 'video',
          aspect_ratio: aspectRatio,
        },
      },
      { timeout: 300000 }
    );

    const videoPart = interaction.output_video;
    if (videoPart?.data) {
      const videoMime = videoPart.mime_type || 'video/mp4';
      res.json({
        videoDataUrl: `data:${videoMime};base64,${videoPart.data}`,
        aspectRatio,
      });
      return;
    }

    if (videoPart?.uri) {
      res.json({
        videoUri: videoPart.uri,
        aspectRatio,
      });
      return;
    }

    res.status(502).json({ error: 'O modelo não retornou dados de vídeo.' });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Véspera Natal server listening on http://localhost:${PORT}`);
  });
}

startServer();
