import { query } from '../db/pool.js';
import {
  DEFAULT_PROFILE,
  normalizeStoredProfile,
} from '../utils/profileValidation.js';

export async function getSiteProfile() {
  const existing = await query('SELECT data FROM site_profile WHERE id = 1');
  if (existing.rows.length > 0) {
    return normalizeStoredProfile(existing.rows[0].data);
  }

  // Auto-seed row id = 1 once on first access
  await query(
    `INSERT INTO site_profile (id, data)
     VALUES (1, $1::jsonb)
     ON CONFLICT (id) DO NOTHING`,
    [JSON.stringify(DEFAULT_PROFILE)]
  );

  const seeded = await query('SELECT data FROM site_profile WHERE id = 1');
  if (seeded.rows.length > 0) {
    return normalizeStoredProfile(seeded.rows[0].data);
  }
  return { ...DEFAULT_PROFILE };
}

export async function upsertSiteProfile(profileData) {
  const { rows } = await query(
    `INSERT INTO site_profile (id, data)
     VALUES (1, $1::jsonb)
     ON CONFLICT (id) DO UPDATE
       SET data = EXCLUDED.data,
           updated_at = NOW()
     RETURNING data`,
    [JSON.stringify(profileData)]
  );

  return normalizeStoredProfile(rows[0]?.data ?? profileData);
}
