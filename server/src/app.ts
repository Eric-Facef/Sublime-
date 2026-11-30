import cors from 'cors';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { prisma } from './lib/prisma';
import { rotaNaoEncontrada, tratarErros } from './middlewares/erros';
import { adminRouter } from './routes/admin';
import { authRouter } from './routes/auth';
import { catalogoRouter } from './routes/catalogo';
import { orcamentoRouter } from './routes/orcamento';
import { pedidosRouter } from './routes/pedidos';

export function criarApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.TRUST_PROXY) app.set('trust proxy', 1);

  // O simulador gera imagens em data:/blob: (prévia, exportação em PNG).
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          'img-src': ["'self'", 'data:', 'blob:'],
          // evita problemas ao testar o build em http://localhost (Safari)
          'upgrade-insecure-requests': null,
        },
      },
    }),
  );
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()) }));

  app.get('/api/saude', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ ok: true, banco: true });
    } catch {
      res.status(503).json({ ok: false, banco: false });
    }
  });

  // Pedidos têm parser próprio (limite maior, por causa das imagens).
  app.use('/api/pedidos', pedidosRouter);

  app.use(express.json({ limit: '100kb' }));
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', catalogoRouter);
  app.use('/api', orcamentoRouter);

  // Produção em um único serviço: se o client foi compilado (npm run build), a API também o serve.
  const pastaClient = fileURLToPath(new URL('../../client/dist', import.meta.url));
  if (existsSync(path.join(pastaClient, 'index.html'))) {
    app.use(express.static(pastaClient, { index: false, maxAge: '1h' }));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(pastaClient, 'index.html'));
    });
  }

  app.use(rotaNaoEncontrada);
  app.use(tratarErros);

  return app;
}
