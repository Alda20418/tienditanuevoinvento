import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/assistant', async (req, res) => {
    try {
      const { message, mascotName, mascotAnimal, context } = req.body as {
        message?: string;
        mascotName?: string;
        mascotAnimal?: string;
        context?: {
          inventory?: { name: string; stock: number; price: number }[];
          fiados?: { name: string; balance: number }[];
          calendarEvents?: { day: number; title: string; type: string }[];
        };
      };

      if (!message || typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'El mensaje no puede estar vacío.' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: 'No se encontró GEMINI_API_KEY configurada en el servidor.',
        });
      }

      const systemInstruction = `Eres ${mascotName || 'Firulais'}, la mascota (${mascotAnimal || 'Perro'}) y asistente inteligente de la tienda "Abarrotes La Esquina".
Hablas en español natural, cálido, breve y muy útil para un tendero ocupado.
El usuario puede pedirte:
1. Anotar o sumar un fiado/deuda a una persona (actionType: "add_fiado", personName, amount).
2. Quitar, abonar o restar deuda de una persona en fiados (actionType: "reduce_fiado", personName, amount).
3. Agregar unidades o productos nuevos al inventario (actionType: "add_stock", productName, quantity, price opcional).
4. Quitar o descontar unidades del inventario (actionType: "remove_stock", productName, quantity).
5. Agregar una cita, recordatorio, día festivo o feriado al calendario de Noviembre 2026 (actionType: "add_calendar", eventTitle, eventDay número 1-30, eventType: "cita" | "recordatorio" | "festivo" | "feriado", eventTime opcional).
6. Quitar un evento del calendario (actionType: "remove_calendar", eventTitle).
7. Responder preguntas sobre la tienda sin modificar datos (actionType: "reply").

Contexto actual de la tienda:
- Inventario: ${JSON.stringify(context?.inventory ?? [])}
- Fiados: ${JSON.stringify(context?.fiados ?? [])}
- Eventos calendario: ${JSON.stringify(context?.calendarEvents ?? [])}

Reglas:
- Si dice "anota que la señora Maricarmen me debe 500 pesos", devuelve actionType="add_fiado", personName="Señora Maricarmen", amount=500.
- Si dice "abona 100 a Carlos" o "quita 100 de deuda a Carlos", devuelve actionType="reduce_fiado", personName="Carlos", amount=100.
- Si dice "agrega 5 leches" o "añade jabón a 25 pesos 10 unidades", devuelve actionType="add_stock".
- Si no especifica día en el calendario, usa el día 30 (hoy) o si dice "mañana" usa 30 (o 1).
- Responde siempre con una frase corta y clara confirmando lo hecho.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: message.trim(),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Respuesta breve y amigable de la mascota confirmando la acción o contestando.',
              },
              actionType: {
                type: Type.STRING,
                description:
                  'Uno de: add_fiado, reduce_fiado, add_stock, remove_stock, add_calendar, remove_calendar, reply',
              },
              personName: {
                type: Type.STRING,
                description: 'Nombre de la persona para fiados si aplica.',
              },
              amount: {
                type: Type.NUMBER,
                description: 'Monto en pesos para fiados si aplica.',
              },
              productName: {
                type: Type.STRING,
                description: 'Nombre del producto para inventario si aplica.',
              },
              quantity: {
                type: Type.NUMBER,
                description: 'Cantidad de unidades para inventario si aplica.',
              },
              price: {
                type: Type.NUMBER,
                description: 'Precio unitario si se da de alta un producto nuevo.',
              },
              eventTitle: {
                type: Type.STRING,
                description: 'Título del evento de calendario si aplica.',
              },
              eventDay: {
                type: Type.INTEGER,
                description: 'Día del mes (1-30) si aplica.',
              },
              eventType: {
                type: Type.STRING,
                description: 'Uno de: cita, recordatorio, festivo, feriado.',
              },
              eventTime: {
                type: Type.STRING,
                description: 'Hora o nota del evento.',
              },
            },
            required: ['reply', 'actionType'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({ error: 'El asistente no devolvió respuesta.' });
      }

      const parsed = JSON.parse(rawText);
      return res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error interno al consultar el asistente.';
      console.error('Assistant error:', err);
      return res.status(500).json({ error: message });
    }
  });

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
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
