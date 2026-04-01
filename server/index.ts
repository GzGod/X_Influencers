import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { getGraphPayload, getHomePayload, getMethodologyPagePayload, getProfilePagePayload, getRankingsPayload } from './store';
import { RelationshipMode } from '../types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

const app = express();
const port = Number(process.env.PORT || 8787);

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/home', async (_req, res, next) => {
  try {
    res.json(await getHomePayload());
  } catch (error) {
    next(error);
  }
});

app.get('/api/rankings', async (_req, res, next) => {
  try {
    res.json(await getRankingsPayload());
  } catch (error) {
    next(error);
  }
});

app.get('/api/profile/:handle', async (req, res, next) => {
  try {
    const mode = (req.query.mode as RelationshipMode) || 'outgoing';
    const payload = await getProfilePagePayload(req.params.handle, mode);
    if (!payload) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

app.get('/api/graph', async (req, res, next) => {
  try {
    const mode = (req.query.mode as RelationshipMode) || 'outgoing';
    const focus = req.query.focus as string | undefined;
    res.json(await getGraphPayload(mode, focus));
  } catch (error) {
    next(error);
  }
});

app.get('/api/themes', async (_req, res, next) => {
  try {
    const payload = await getHomePayload();
    res.json(payload.featuredThemes);
  } catch (error) {
    next(error);
  }
});

app.get('/api/methodology', async (_req, res, next) => {
  try {
    res.json(await getMethodologyPagePayload());
  } catch (error) {
    next(error);
  }
});

app.use(express.static(distDir));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    next();
    return;
  }
  res.sendFile(path.resolve(distDir, 'index.html'));
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : 'Unexpected server error';
  res.status(500).json({ error: message });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${port}`);
});
