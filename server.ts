import dotenv from 'dotenv';
import { createExpressApp } from './server/createApp.ts';

dotenv.config();

async function startServer() {
  const portArgIndex = process.argv.indexOf('--port');
  const cliPort =
    portArgIndex !== -1 && process.argv[portArgIndex + 1]
      ? parseInt(process.argv[portArgIndex + 1], 10)
      : NaN;
  const PORT = !Number.isNaN(cliPort)
    ? cliPort
    : process.env.PORT
    ? parseInt(process.env.PORT, 10)
    : 3000;

  const app = await createExpressApp({ isServerless: false });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Assessment COMET server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
