const required = ['DATABASE_URL', 'UPLOAD_DIR'];
for (const k of required) {
  if (!process.env[k]) { console.error(`Missing env var ${k}`); process.exit(1); }
}
module.exports = {
  port: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL,
  uploadDir: process.env.UPLOAD_DIR,
};
