const test = require('node:test');
const assert = require('node:assert');
const { Pool } = require('pg');

test('can insert and read a note', async () => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query("INSERT INTO notes(text) VALUES ('hello')");
  const { rows } = await pool.query('SELECT text FROM notes');
  assert.ok(rows.some(r => r.text === 'hello'));
  await pool.end();
});
