
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Load api.js only after dotenv has loaded environment variables
const { default: handler } = await import('./api.js');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

app.use((_q, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/healthz', (_q, res) => res.type('text').send('ok'));
app.get('/admin', (_q, res) => res.redirect('/admin.html'));

app.all('/api', express.raw({ type: () => true, limit: '5mb' }), async (req, res) => {
  try {
    const headers = new Headers({
      authorization: req.get('authorization') || '',
      'content-type': req.get('content-type') || 'application/json'
    });

    const hasBody = !['GET', 'HEAD'].includes(req.method) && req.body?.length;

    const out = await handler(
      new Request(`${req.protocol}://${req.get('host')}${req.originalUrl}`, {
        method: req.method,
        headers,
        body: hasBody ? req.body : undefined
      })
    );

    res.status(out.status);
    out.headers.forEach((v, k) => res.setHeader(k, v));
    res.send(Buffer.from(await out.arrayBuffer()));

  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

app.use(express.static(pub, { extensions: ['html'] }));

app.use((_q, res) => res.status(404).type('text').send('Page not found'));

const port = process.env.PORT || 3000;

app.listen(port, '0.0.0.0', () => {
  console.log('Portfolio running on port ' + port);
});
