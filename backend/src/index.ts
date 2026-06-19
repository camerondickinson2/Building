import express from 'express';
import cors from 'cors';
import industriesRouter from './routes/industries';
import metricsRouter from './routes/metrics';
import notesRouter from './routes/notes';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/industries', industriesRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/notes', notesRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
