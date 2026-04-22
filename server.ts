import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import { db } from './src/db/init.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Get all zones
  app.get('/api/zones', (req, res) => {
    const zones = db.prepare('SELECT * FROM zones').all();
    res.json(zones);
  });

  // Get all LGAs
  app.get('/api/lgas', (req, res) => {
    const lgas = db.prepare('SELECT * FROM lgas').all();
    res.json(lgas);
  });

  // Get all facilities
  app.get('/api/facilities', (req, res) => {
    const facilities = db.prepare(`
      SELECT f.*, l.name as lga_name, z.name as zone_name 
      FROM facilities f
      JOIN lgas l ON f.lga_id = l.id
      JOIN zones z ON f.zone_id = z.id
    `).all();
    res.json(facilities);
  });

  // Get dashboard metrics
  app.get('/api/metrics', (req, res) => {
    const { role, facility_id, lga_id, zone_id } = req.query;
    
    let patientQuery = 'SELECT COUNT(*) as count FROM patients';
    let encounterQuery = 'SELECT COUNT(*) as count FROM encounters';
    let highRiskQuery = "SELECT COUNT(*) as count FROM encounters WHERE risk_level = 'high-risk'";
    let params: any[] = [];

    // Apply RBAC filters
    if (role === 'CHEW' || role === 'Clinician') {
      patientQuery += ' WHERE facility_id = ?';
      encounterQuery += ' WHERE facility_id = ?';
      highRiskQuery += ' AND facility_id = ?';
      params = [facility_id];
    } else if (role === 'LGA_SUPERVISOR') {
      patientQuery += ' WHERE lga_id = ?';
      encounterQuery += ' JOIN facilities f ON encounters.facility_id = f.id WHERE f.lga_id = ?';
      highRiskQuery += ' AND facility_id IN (SELECT id FROM facilities WHERE lga_id = ?)';
      params = [lga_id];
    } else if (role === 'KSPHCA') {
      // Only PHC, MCH, MCHC, IWC
      patientQuery += " JOIN facilities f ON patients.facility_id = f.id WHERE f.facility_type IN ('PHC', 'MCH', 'MCHC', 'IWC')";
      encounterQuery += " JOIN facilities f ON encounters.facility_id = f.id WHERE f.facility_type IN ('PHC', 'MCH', 'MCHC', 'IWC')";
      highRiskQuery += " AND facility_id IN (SELECT id FROM facilities WHERE facility_type IN ('PHC', 'MCH', 'MCHC', 'IWC'))";
    }

    const totalPatients = db.prepare(patientQuery).get(params) as { count: number };
    const totalEncounters = db.prepare(encounterQuery).get(params) as { count: number };
    const highRiskPatients = db.prepare(highRiskQuery).get(params) as { count: number };

    // Get zone breakdown for State level
    let zoneBreakdown = [];
    if (role === 'M&E' || role === 'MOH' || role === 'KSPHCA') {
      zoneBreakdown = db.prepare(`
        SELECT z.name, COUNT(p.id) as patient_count
        FROM zones z
        LEFT JOIN lgas l ON z.id = l.zone_id
        LEFT JOIN facilities f ON l.id = f.lga_id
        LEFT JOIN patients p ON f.id = p.facility_id
        GROUP BY z.id
      `).all();
    }

    let facilityName = null;
    if (facility_id) {
      const f = db.prepare('SELECT name FROM facilities WHERE id = ?').get(facility_id) as { name: string };
      if (f) facilityName = f.name;
    }

    res.json({
      totalPatients: totalPatients.count,
      totalEncounters: totalEncounters.count,
      highRiskPatients: highRiskPatients.count,
      zoneBreakdown,
      facilityName
    });
  });

  // Get activity logs
  app.get('/api/activity-logs', (req, res) => {
    const { lga_id } = req.query;
    if (!lga_id) return res.status(400).json({ error: 'lga_id required' });
    
    const logs = db.prepare(`
      SELECT a.*, f.name as facility_name 
      FROM activity_logs a
      LEFT JOIN facilities f ON a.facility_id = f.id
      WHERE a.lga_id = ?
      ORDER BY a.timestamp DESC
      LIMIT 50
    `).all(lga_id);
    
    res.json(logs);
  });

  // Get recent encounters for a facility
  app.get('/api/encounters', (req, res) => {
    const { facility_id } = req.query;
    if (!facility_id) return res.status(400).json({ error: 'facility_id required' });
    
    const encounters = db.prepare(`
      SELECT e.*, p.name as patient_name 
      FROM encounters e
      JOIN patients p ON e.patient_id = p.id
      WHERE e.facility_id = ?
      ORDER BY e.date DESC
      LIMIT 10
    `).all(facility_id);
    
    res.json(encounters);
  });

  // Add activity log
  app.post('/api/activity-logs', (req, res) => {
    const { user_name, role, facility_id, lga_id, action } = req.body;
    const insert = db.prepare('INSERT INTO activity_logs (user_name, role, facility_id, lga_id, action, timestamp) VALUES (?, ?, ?, ?, ?, ?)');
    insert.run(user_name, role, facility_id, lga_id, action, new Date().toISOString());
    res.json({ success: true });
  });

  // Get reports
  app.get('/api/reports', (req, res) => {
    const { lga_id } = req.query;
    let query = 'SELECT * FROM reports ORDER BY timestamp DESC';
    let params: any[] = [];
    
    if (lga_id) {
      query = 'SELECT * FROM reports WHERE lga_id = ? ORDER BY timestamp DESC';
      params = [lga_id];
    }
    
    const reports = db.prepare(query).all(params);
    res.json(reports);
  });

  // Submit report
  app.post('/api/reports', (req, res) => {
    const { author_name, lga_id, title, type, content, status = 'Submitted' } = req.body;
    const insert = db.prepare('INSERT INTO reports (author_name, lga_id, title, type, content, status, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)');
    insert.run(author_name, lga_id, title, type || 'Monthly Report', content, status, new Date().toISOString());
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
