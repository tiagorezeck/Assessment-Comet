import type { Request, Response } from 'express';
import { createExpressApp } from '../server/createApp.js';

const appPromise = createExpressApp({ isServerless: true });

export default async function handler(req: Request, res: Response) {
  const app = await appPromise;
  return app(req, res);
}
