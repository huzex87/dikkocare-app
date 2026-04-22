import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'dikkocare.db');
const isNewDb = !fs.existsSync(dbPath);

export const db = new Database(dbPath);

if (isNewDb) {
  console.log('Initializing new database...');
  
  db.exec(`
    CREATE TABLE zones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );

    CREATE TABLE lgas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      zone_id INTEGER,
      FOREIGN KEY (zone_id) REFERENCES zones(id)
    );

    CREATE TABLE facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      facility_type TEXT NOT NULL,
      lga_id INTEGER,
      zone_id INTEGER,
      latitude REAL,
      longitude REAL,
      is_active BOOLEAN DEFAULT 1,
      FOREIGN KEY (lga_id) REFERENCES lgas(id),
      FOREIGN KEY (zone_id) REFERENCES zones(id)
    );

    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      facility_id INTEGER,
      lga_id INTEGER,
      zone_id INTEGER,
      FOREIGN KEY (facility_id) REFERENCES facilities(id)
    );

    CREATE TABLE patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER,
      sex TEXT,
      phone TEXT,
      lga_id INTEGER,
      facility_id INTEGER,
      FOREIGN KEY (lga_id) REFERENCES lgas(id),
      FOREIGN KEY (facility_id) REFERENCES facilities(id)
    );

    CREATE TABLE encounters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER,
      facility_id INTEGER,
      bp_systolic INTEGER,
      bp_diastolic INTEGER,
      glucose REAL,
      hba1c REAL,
      risk_level TEXT,
      date TEXT,
      FOREIGN KEY (patient_id) REFERENCES patients(id),
      FOREIGN KEY (facility_id) REFERENCES facilities(id)
    );

    CREATE TABLE activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_name TEXT NOT NULL,
      role TEXT NOT NULL,
      facility_id INTEGER,
      lga_id INTEGER,
      action TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );

    CREATE TABLE reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author_name TEXT NOT NULL,
      lga_id INTEGER,
      title TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'Monthly Report',
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Submitted',
      timestamp TEXT NOT NULL
    );
  `);

  // Seed Data
  const insertZone = db.prepare('INSERT INTO zones (id, name) VALUES (?, ?)');
  insertZone.run(1, 'Funtua');
  insertZone.run(2, 'Daura');
  insertZone.run(3, 'Katsina');

  const insertLga = db.prepare('INSERT INTO lgas (id, name, zone_id) VALUES (?, ?, ?)');
  insertLga.run(1, 'Funtua', 1);
  insertLga.run(2, 'Malumfashi', 1);
  insertLga.run(3, 'Daura', 2);
  insertLga.run(4, 'Kankia', 2);
  insertLga.run(5, 'Katsina', 3);
  insertLga.run(6, 'Charanchi', 3);

  const insertFacility = db.prepare('INSERT INTO facilities (id, name, facility_type, lga_id, zone_id) VALUES (?, ?, ?, ?, ?)');
  // Funtua LGA
  insertFacility.run(1, 'CHC Funtua', 'PHC', 1, 1);
  insertFacility.run(2, 'GH Funtua', 'GH', 1, 1);
  insertFacility.run(3, 'IWC Funtua', 'IWC', 1, 1);
  // Malumfashi LGA
  insertFacility.run(4, 'CHC Malumfashi', 'PHC', 2, 1);
  insertFacility.run(5, 'GH Malumfashi', 'GH', 2, 1);
  insertFacility.run(6, 'PHC Dayi', 'PHC', 2, 1);
  // Daura LGA
  insertFacility.run(7, 'CHC Daura', 'PHC', 3, 2);
  insertFacility.run(8, 'GH Daura', 'GH', 3, 2);
  insertFacility.run(9, 'MCHC Hindatu', 'MCHC', 3, 2);
  // Kankia LGA
  insertFacility.run(10, 'PHC Galadima', 'PHC', 4, 2);
  insertFacility.run(11, 'GH Kankia', 'GH', 4, 2);
  insertFacility.run(12, 'PHC Rimaye', 'PHC', 4, 2);
  // Katsina LGA
  insertFacility.run(13, 'PHC Abba 33 (Filin Canada)', 'PHC', 5, 3);
  insertFacility.run(14, 'MCH Kofar Marusa', 'MCH', 5, 3);
  insertFacility.run(15, 'MCH Kofar Guga', 'MCH', 5, 3);
  // Charanchi LGA
  insertFacility.run(16, 'PHC Koda', 'PHC', 6, 3);
  insertFacility.run(17, 'GH Charanchi', 'GH', 6, 3);
  insertFacility.run(18, 'PHC Radda', 'PHC', 6, 3);

  // Seed some mock patients and encounters
  const insertPatient = db.prepare('INSERT INTO patients (name, age, sex, lga_id, facility_id) VALUES (?, ?, ?, ?, ?)');
  const insertEncounter = db.prepare('INSERT INTO encounters (patient_id, facility_id, bp_systolic, bp_diastolic, risk_level, date) VALUES (?, ?, ?, ?, ?, ?)');
  
  for (let i = 1; i <= 100; i++) {
    const facilityId = Math.floor(Math.random() * 18) + 1;
    const lgaId = db.prepare('SELECT lga_id FROM facilities WHERE id = ?').get(facilityId) as { lga_id: number };
    
    const info = insertPatient.run(`Patient ${i}`, Math.floor(Math.random() * 50) + 20, Math.random() > 0.5 ? 'M' : 'F', lgaId.lga_id, facilityId);
    
    const sys = Math.floor(Math.random() * 60) + 100;
    const dia = Math.floor(Math.random() * 40) + 60;
    let risk = 'normal';
    if (sys > 140 || dia > 90) risk = 'high-risk';
    else if (sys > 120 || dia > 80) risk = 'pre-disease';

    insertEncounter.run(info.lastInsertRowid, facilityId, sys, dia, risk, new Date().toISOString());
  }

  // Seed Activity Logs
  const insertLog = db.prepare('INSERT INTO activity_logs (user_name, role, facility_id, lga_id, action, timestamp) VALUES (?, ?, ?, ?, ?, ?)');
  insertLog.run('Dr. Amina', 'CHEW', 1, 1, 'Logged in', new Date(Date.now() - 3600000).toISOString());
  insertLog.run('Nurse Fatima', 'CHEW', 2, 1, 'Registered 5 patients', new Date(Date.now() - 7200000).toISOString());
  insertLog.run('Dr. Amina', 'CHEW', 1, 1, 'Recorded encounter', new Date(Date.now() - 1800000).toISOString());

  // Seed Reports
  const insertReport = db.prepare('INSERT INTO reports (author_name, lga_id, title, type, content, status, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertReport.run('Funtua LGA Supervisor', 1, 'Weekly Data Quality Report', 'Weekly Report', 'Data entry compliance is at 92%. CHC Funtua needs to improve follow-up logging.', 'Reviewed', new Date(Date.now() - 86400000).toISOString());
  insertReport.run('Funtua LGA Supervisor', 1, 'Low Follow-up Rate in Funtua PHCs', 'Monthly Report', 'Observed low follow-up compliance across 2 PHCs. Actions initiated: CHW reassignment, community sensitisation.', 'Submitted', new Date(Date.now() - 172800000).toISOString());

  console.log('Database initialized with seed data.');
}
