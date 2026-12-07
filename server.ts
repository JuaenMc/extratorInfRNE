import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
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

const KNOWN_SP_CEPS: Record<string, { logradouro: string; bairro: string; localidade: string; uf: string }> = {
  '03018000': { logradouro: 'Rua Coimbra', bairro: 'Brás', localidade: 'São Paulo', uf: 'SP' },
  '03017000': { logradouro: 'Rua Bresser', bairro: 'Brás', localidade: 'São Paulo', uf: 'SP' },
  '05077000': { logradouro: 'Rua Hugo D\'Antola', bairro: 'Lapa de Baixo', localidade: 'São Paulo', uf: 'SP' },
  '01106000': { logradouro: 'Rua Mamoré', bairro: 'Bom Retiro', localidade: 'São Paulo', uf: 'SP' },
  '03105000': { logradouro: 'Rua da Mooca', bairro: 'Mooca', localidade: 'São Paulo', uf: 'SP' },
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/cep/:cep', async (req, res) => {
    const cleanCep = (req.params.cep || '').replace(/\D/g, '');
    if (cleanCep.length !== 8) {
      res.status(400).json({ error: 'CEP deve conter 8 dígitos.' });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (response.ok) {
        const data = (await response.json()) as {
          erro?: boolean;
          logradouro?: string;
          bairro?: string;
          localidade?: string;
          uf?: string;
        };
        if (!data.erro && data.localidade) {
          res.json({
            logradouro: data.logradouro || '',
            bairro: data.bairro || '',
            localidade: data.localidade,
            uf: data.uf || 'SP',
          });
          return;
        }
      }
    } catch {
      // Fallback to local known São Paulo CEPs if external fetch is unavailable
    }

    const fallback = KNOWN_SP_CEPS[cleanCep];
    if (fallback) {
      res.json(fallback);
      return;
    }

    res.status(404).json({ error: 'CEP não encontrado.' });
  });

  app.post('/api/test-ai', async (_req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        provider: 'gemini-4-hydrogen',
        message: 'Chave GEMINI_API_KEY não configurada no ambiente do servidor.',
      });
      return;
    }

    const started = Date.now();
    try {
      const result = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: 'Responda apenas: OK',
      });
      const latencyMs = Date.now() - started;
      res.json({
        ok: true,
        provider: 'gemini-4-hydrogen',
        latencyMs,
        responseText: (result.text || '').trim(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido ao testar Gemini Flash.';
      res.status(502).json({
        ok: false,
        provider: 'gemini-4-hydrogen',
        message,
      });
    }
  });

  app.post('/api/extract-document', async (req, res) => {
    const { imageBase64, mimeType, docType } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      docType?: string;
    };

    if (!imageBase64 || !mimeType) {
      res.status(400).json({ error: 'Envie uma imagem válida (base64 e mimeType).' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Chave GEMINI_API_KEY não configurada. Configure em Settings > Secrets para extração real.',
      });
      return;
    }

    try {
      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text:
                `Analise esta imagem de documento migratório (${docType || 'Cédula de Identidade / Certidão'}). ` +
                'Extraia os dados do titular em português/espanhol exatamente como constam no documento. ' +
                'Se um campo não estiver visível na imagem (ex: verso ou frente apenas), retorne string vazia "" para ele e inclua o nome do campo em "camposConferir". ' +
                'Formate datas como DD/MM/AAAA.',
            },
          ],
        },
        config: {
          systemInstruction:
            'Você é um especialista em leitura documental para regularização migratória no Brasil (SISMIGRA / Polícia Federal). Retorne estritamente JSON válido.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nome: { type: Type.STRING, description: 'Primeiro(s) nome(s) do titular' },
              sobrenome: { type: Type.STRING, description: 'Sobrenomes / apellidos do titular' },
              dataNascimento: { type: Type.STRING, description: 'Data de nascimento DD/MM/AAAA' },
              estadoCivil: { type: Type.STRING, description: 'Solteiro(a), Casado(a) ou Divorciado(a)' },
              numeroCI: { type: Type.STRING, description: 'Número da Cédula de Identidade com sufixo de departamento se houver' },
              nomePai: { type: Type.STRING, description: 'Nome completo do pai' },
              nomeMae: { type: Type.STRING, description: 'Nome completo da mãe' },
              camposConferir: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Lista de chaves de campos com baixa confiança ou ausentes (ex: dataNascimento, numeroCI, nomeMae)',
              },
            },
          },
        },
      });

      const raw = (response.text || '{}').trim();
      const parsed = JSON.parse(raw);
      res.json({
        ok: true,
        model: 'gemini-4-hydrogen',
        data: parsed,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao processar imagem com Gemini Flash.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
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
    console.log(`MercosulDocs server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
