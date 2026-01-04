import express from "express";
import mysql from "mysql2";
import cors from "cors";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());

// DB CONNECTION
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "eventplanner_db",
});

// STATIC IMAGES
app.use("/upload", express.static(path.join(process.cwd(), "upload")));

// =============================
// GET EVENT TYPES
// =============================
app.get("/api/event-types", (req, res) => {
  const sql = "SELECT id, name, image FROM event_types ORDER BY id";
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// =============================
// GET SERVICES BY EVENT TYPE
// =============================
// GET /api/services?event_type_id=7
app.get('/api/services', (req, res) => {
  const { event_type_id } = req.query;

  const sql = `
    SELECT s.id, s.name
    FROM services s
    JOIN event_type_services ets ON ets.service_id = s.id
    WHERE ets.event_type_id = ?
  `;

  db.query(sql, [event_type_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
// GET /api/service-options?service_id=1
app.get('/api/service-options', (req, res) => {
  const { service_id } = req.query;

  const sql = `
    SELECT id, name, price, image_url
    FROM service_options
    WHERE service_id = ?
  `;

  db.query(sql, [service_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
// =============================
// GET PLACES BY EVENT TYPE
app.get('/api/places', (req, res) => {
  const { event_type_id } = req.query;

  const sql = `
    SELECT 
      p.id,
      p.name,
      p.location,
      p.price,
      p.avg_rating
    FROM places p
    JOIN event_type_places etp ON etp.place_id = p.id
    WHERE etp.event_type_id = ?
  `;

  db.query(sql, [event_type_id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// =============================
app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});