const { DatabaseSync } = require('node:sqlite');
console.log('starting');
try {
  const db = new DatabaseSync('./test.db');
  console.log('db created');
  db.exec('CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY)');
  console.log('table created');
} catch (e) {
  console.error(e);
}
