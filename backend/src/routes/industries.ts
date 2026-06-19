import { Router, Request, Response } from 'express';
import db from '../db/database';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

function withTags(industry: Record<string, unknown>) {
  const tags = db.prepare('SELECT label FROM tags WHERE industry_id = ?').all(industry.id) as { label: string }[];
  return { ...industry, tags: tags.map(t => t.label) };
}

router.get('/', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM industries ORDER BY name ASC').all() as Record<string, unknown>[];
  res.json(rows.map(withTags));
});

router.get('/:id', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM industries WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(withTags(row));
});

router.post('/', (req: Request, res: Response) => {
  const { name, sector, description, icon, color, tags } = req.body;
  if (!name || !sector) return res.status(400).json({ error: 'name and sector are required' });

  const id = uuidv4();
  const now = new Date().toISOString();
  try {
    db.prepare(`
      INSERT INTO industries (id, name, sector, description, status, invited_at, icon, color)
      VALUES (?, ?, ?, ?, 'invited', ?, ?, ?)
    `).run(id, name, sector, description || null, now, icon || '🏭', color || '#6366f1');

    (tags || []).forEach((label: string) => {
      db.prepare('INSERT INTO tags (id, industry_id, label) VALUES (?, ?, ?)').run(uuidv4(), id, label);
    });

    const created = db.prepare('SELECT * FROM industries WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json(withTags(created));
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    res.status(409).json({ error: msg });
  }
});

router.patch('/:id/status', (req: Request, res: Response) => {
  const { status } = req.body;
  const validStatuses = ['invited', 'pending', 'active', 'inactive'];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });

  const now = new Date().toISOString();
  const extra = status === 'active' ? ', joined_at = ?' : '';
  const params = status === 'active' ? [status, now, req.params.id] : [status, req.params.id];

  db.prepare(`UPDATE industries SET status = ?${extra} WHERE id = ?`).run(...params);
  const updated = db.prepare('SELECT * FROM industries WHERE id = ?').get(req.params.id) as Record<string, unknown> | undefined;
  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json(withTags(updated));
});

router.delete('/:id', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM industries WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.status(204).send();
});

export default router;
