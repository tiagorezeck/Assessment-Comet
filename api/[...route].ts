import type { Request, Response } from 'express';
import { createExpressApp } from '../server/createApp.js';

let appPromise: ReturnType<typeof createExpressApp> | null = null;

function getApp() {
  if (!appPromise) {
    appPromise = createExpressApp({ isServerless: true }).catch((err) => {
      appPromise = null;
      throw err;
    });
  }
  return appPromise;
}

export default async function handler(req: Request, res: Response) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (err) {
    console.error('[vercel-api] Failed to initialize Express app:', err);
    return res.status(500).json({
      error: 'Falha ao inicializar a API no servidor.',
    });
  }
}
