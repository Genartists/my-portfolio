import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { query } from './db/pool.js';
import publicRoute from './routes/publicRoute.js';
import adminRoute from './routes/adminRoute.js';
import { UPLOADS_DIR } from './middleware/uploadMedia.js';
import {
  adminAuth,
  adminLoginHandler,
  loginLimiter,
} from './middleware/authAdmin.js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(
  cors({
    origin: function (origin, callback) {
      callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    console.error('Healthcheck DB error:', err.message);
    res.json({ status: 'ok', db: 'unavailable' });
  }
});

app.post('/api/admin/login', loginLimiter, adminLoginHandler);
app.use('/api/admin', adminAuth, adminRoute);
app.use('/api/public', publicRoute);

app.listen(PORT, () => {
  console.log(`[server] Server listening on port ${PORT}`);
});
