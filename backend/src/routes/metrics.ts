import { Router, Request, Response } from 'express';
import db from '../db/database';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

router.get('/:industryId', (req: Request, res: Response) => {
  const rows = db.prepare(`
    SELECT * FROM metrics WHERE industry_id = ?
    ORDER BY year ASC, quarter ASC
  `).all(req.params.industryId);
  res.json(rows);
});

router.post('/:industryId', (req: Request, res: Response) => {
  const { year, quarter, revenue, growth_rate, market_share, employment, investment } = req.body;
  if (!year || !quarter) return res.status(400).json({ error: 'year and quarter are required' });

  const id = uuidv4();
  const now = new Date().toISOString();
  try {
    db.prepare(`
      INSERT INTO metrics (id, industry_id, year, quarter, revenue, growth_rate, market_share, employment, investment, recorded_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.params.industryId, year, quarter, revenue ?? null, growth_rate ?? null, market_share ?? null, employment ?? null, investment ?? null, now);
    const created = db.prepare('SELECT * FROM metrics WHERE id = ?').get(id);
    res.status(201).json(created);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    res.status(409).json({ error: msg });
  }
});

router.get('/compare/summary', (_req: Request, res: Response) => {
  const rows = db.prepare(`
    SELECT
      i.id, i.name, i.sector, i.icon, i.color,
      AVG(m.revenue) as avg_revenue,
      AVG(m.growth_rate) as avg_growth,
      AVG(m.market_share) as avg_market_share,
      MAX(m.employment) as peak_employment,
      SUM(m.investment) as total_investment
    FROM industries i
    LEFT JOIN metrics m ON m.industry_id = i.id
    WHERE i.status = 'active'
    GROUP BY i.id
    ORDER BY avg_revenue DESC
  `).all();
  res.json(rows);
});

export default router;
