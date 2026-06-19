import db from './database';
import { v4 as uuidv4 } from 'uuid';

const industries = [
  { name: 'Technology', sector: 'Information Technology', description: 'Software, hardware, and digital services companies', icon: '💻', color: '#6366f1', status: 'active' },
  { name: 'Healthcare', sector: 'Health Services', description: 'Hospitals, pharmaceuticals, and medical devices', icon: '🏥', color: '#10b981', status: 'active' },
  { name: 'Finance', sector: 'Financial Services', description: 'Banking, insurance, and investment firms', icon: '🏦', color: '#f59e0b', status: 'active' },
  { name: 'Energy', sector: 'Utilities & Energy', description: 'Oil, gas, renewables, and utilities', icon: '⚡', color: '#ef4444', status: 'active' },
  { name: 'Manufacturing', sector: 'Industrial', description: 'Production, fabrication, and assembly operations', icon: '🔧', color: '#8b5cf6', status: 'pending' },
  { name: 'Retail', sector: 'Consumer Goods', description: 'E-commerce and brick-and-mortar retail', icon: '🛒', color: '#ec4899', status: 'invited' },
];

const metricsTemplate = [
  { year: 2023, quarter: 1, revenueBase: 1200, growthBase: 8.2, marketShareBase: 18, employmentBase: 450000, investmentBase: 340 },
  { year: 2023, quarter: 2, revenueBase: 1350, growthBase: 9.1, marketShareBase: 19, employmentBase: 460000, investmentBase: 380 },
  { year: 2023, quarter: 3, revenueBase: 1420, growthBase: 11.4, marketShareBase: 20, employmentBase: 475000, investmentBase: 410 },
  { year: 2023, quarter: 4, revenueBase: 1580, growthBase: 13.2, marketShareBase: 21, employmentBase: 490000, investmentBase: 450 },
  { year: 2024, quarter: 1, revenueBase: 1640, growthBase: 12.1, marketShareBase: 21.5, employmentBase: 500000, investmentBase: 470 },
  { year: 2024, quarter: 2, revenueBase: 1720, growthBase: 14.3, marketShareBase: 22, employmentBase: 515000, investmentBase: 510 },
];

const tagMap: Record<string, string[]> = {
  Technology: ['High Growth', 'Digital', 'Innovation'],
  Healthcare: ['Regulated', 'Essential', 'R&D Heavy'],
  Finance: ['Regulated', 'Global', 'Risk Sensitive'],
  Energy: ['Capital Intensive', 'ESG Focus', 'Commodity'],
  Manufacturing: ['Supply Chain', 'Export', 'Labour Intensive'],
  Retail: ['Consumer Facing', 'Seasonal', 'E-Commerce'],
};

const now = new Date().toISOString();

industries.forEach((ind, i) => {
  const id = uuidv4();
  const multiplier = 0.5 + i * 0.3;

  const exists = db.prepare('SELECT id FROM industries WHERE name = ?').get(ind.name);
  if (exists) return;

  db.prepare(`
    INSERT INTO industries (id, name, sector, description, status, invited_at, joined_at, icon, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, ind.name, ind.sector, ind.description, ind.status,
    now,
    ind.status === 'active' ? now : null,
    ind.icon, ind.color
  );

  if (ind.status === 'active') {
    metricsTemplate.forEach(m => {
      db.prepare(`
        INSERT OR IGNORE INTO metrics (id, industry_id, year, quarter, revenue, growth_rate, market_share, employment, investment, recorded_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(), id, m.year, m.quarter,
        Math.round(m.revenueBase * multiplier * (0.9 + Math.random() * 0.2)),
        parseFloat((m.growthBase * (0.8 + Math.random() * 0.4)).toFixed(2)),
        parseFloat((m.marketShareBase * multiplier * (0.9 + Math.random() * 0.2)).toFixed(2)),
        Math.round(m.employmentBase * multiplier * (0.9 + Math.random() * 0.2)),
        Math.round(m.investmentBase * multiplier * (0.9 + Math.random() * 0.2)),
        now
      );
    });
  }

  (tagMap[ind.name] || []).forEach(label => {
    db.prepare('INSERT INTO tags (id, industry_id, label) VALUES (?, ?, ?)').run(uuidv4(), id, label);
  });
});

console.log('Seed complete.');
