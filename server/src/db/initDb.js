// import fs from 'node:fs/promises';
// import path from 'node:path';
// import { fileURLToPath } from 'node:url';
// import pool, { query } from './pool.js';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// export async function initTables() {
//   const schemaPath = path.join(__dirname, 'schema.sql');
//   const sql = await fs.readFile(schemaPath, 'utf8');
//   await query(sql);
// }

// const isDirectRun =
//   process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

// if (isDirectRun) {
//   initTables()
//     .then(() => {
//       console.log('[db] Tables initialized successfully.');
//     })
//     .catch((err) => {
//       console.error('[db] Failed to initialize tables:', err);
//       process.exitCode = 1;
//     })
//     .finally(() => pool.end());
// }
