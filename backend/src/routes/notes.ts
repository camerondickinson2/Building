import { Router, Request, Response } from 'express';
import db from '../db/database';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.get('/:industryId', (req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM notes WHERE industry_id = ? ORDER BY created_at DESC').all(req.params.industryId);
  res.json(rows);
});

router.post('/:industryId', (req: Request, res: Response) => {
  const { content, author } = req.body;
  if (!content) return res.status(400).json({ error: 'content is required' });
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare('INSERT INTO notes (id, industry_id, content, author, created_at) VALUES (?, ?, ?, ?, ?)').run(id, req.params.industryId, content, author || 'Analyst', now);
  const created = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
  res.status(201).json(created);
});

router.delete('/:noteId', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.noteId);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.status(204).send();
});

export default router;
