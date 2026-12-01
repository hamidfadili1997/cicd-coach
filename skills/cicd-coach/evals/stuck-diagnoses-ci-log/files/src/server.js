const express = require('express');
const multer = require('multer');
const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({ connectionString: config.databaseUrl });
const app = express();
app.use(express.json());
const upload = multer({ dest: config.uploadDir });

app.get('/health', async (_req, res) => {
  try {
    await Promise.race([
      pool.query('SELECT 1'),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2000)),
    ]);
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'db_unavailable' });
  }
});

app.get('/notes', async (_req, res) => {
  const { rows } = await pool.query('SELECT id, text FROM notes ORDER BY id');
  res.json(rows);
});

app.post('/notes', async (req, res) => {
  const { rows } = await pool.query('INSERT INTO notes(text) VALUES ($1) RETURNING id', [req.body.text]);
  res.status(201).json(rows[0]);
});

app.post('/attachments', upload.single('file'), (req, res) => {
  res.status(201).json({ stored: req.file.filename });
});

const server = app.listen(config.port, () => console.log(`listening on ${config.port}`));
process.on('SIGTERM', () => server.close(() => pool.end()));
