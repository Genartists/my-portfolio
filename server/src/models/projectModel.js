import { query } from '../db/pool.js';

function mapProjectRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    heading: row.heading,
    tagline: row.tagline,
    status: row.status,
    isPublished: row.is_published,
    description: row.description,
    architecture: row.architecture,
    outcome: row.outcome,
    techStack: row.tech_stack,
    mediaUrl: row.media_url,
    mediaType: row.media_type,
    liveUrl: row.live_url,
    repoUrl: row.repo_url,
    dateLabel: row.date_label,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Public route
export async function getPublishedProjects() {
  const { rows } = await query(
    `SELECT * FROM projects
     WHERE is_published = TRUE
     ORDER BY sort_order ASC, id ASC`
  );
  return rows.map(mapProjectRow);
}

// Public detail route
export async function getPublishedProjectBySlug(slug) {
  const { rows } = await query(
    `SELECT * FROM projects
     WHERE slug = $1 AND is_published = TRUE`,
    [slug]
  );
  return mapProjectRow(rows[0]);
}

// Admin route
export async function getAllProjects() {
  const { rows } = await query(
    `SELECT * FROM projects
     ORDER BY sort_order ASC, id ASC`
  );
  return rows.map(mapProjectRow);
}

export async function getProjectById(id) {
  const { rows } = await query(
    `SELECT * FROM projects
     WHERE id = $1`,
    [id]
  );
  return mapProjectRow(rows[0]);
}

export async function createProject(data) {
  const { rows } = await query(
    `INSERT INTO projects (
      slug, heading, tagline, status, is_published,
      description, architecture, outcome, tech_stack,
      media_url, media_type, live_url, repo_url, date_label, sort_order
    ) VALUES (
      $1, $2, $3, $4, $5,
      $6, $7, $8, $9,
      $10, $11, $12, $13, $14, $15
    )
    RETURNING *`,
    [
      data.slug,
      data.heading,
      data.tagline ?? '',
      data.status ?? 'completed',
      data.isPublished ?? true,
      data.description,
      data.architecture ?? '',
      data.outcome ?? '',
      data.techStack ?? [],
      data.mediaUrl ?? null,
      data.mediaType ?? 'image',
      data.liveUrl ?? null,
      data.repoUrl ?? null,
      data.dateLabel ?? '',
      data.sortOrder ?? 0,
    ]
  );
  return mapProjectRow(rows[0]);
}

export async function updateProject(id, data) {
  const { rows } = await query(
    `UPDATE projects SET
      slug = COALESCE($1, slug),
      heading = COALESCE($2, heading),
      tagline = COALESCE($3, tagline),
      status = COALESCE($4, status),
      is_published = COALESCE($5, is_published),
      description = COALESCE($6, description),
      architecture = COALESCE($7, architecture),
      outcome = COALESCE($8, outcome),
      tech_stack = COALESCE($9, tech_stack),
      media_url = COALESCE($10, media_url),
      media_type = COALESCE($11, media_type),
      live_url = COALESCE($12, live_url),
      repo_url = COALESCE($13, repo_url),
      date_label = COALESCE($14, date_label),
      sort_order = COALESCE($15, sort_order)
    WHERE id = $16
    RETURNING *`,
    [
      data.slug ?? null,
      data.heading ?? null,
      data.tagline ?? null,
      data.status ?? null,
      data.isPublished ?? null,
      data.description ?? null,
      data.architecture ?? null,
      data.outcome ?? null,
      data.techStack ?? null,
      data.mediaUrl ?? null,
      data.mediaType ?? null,
      data.liveUrl ?? null,
      data.repoUrl ?? null,
      data.dateLabel ?? null,
      data.sortOrder ?? null,
      id,
    ]
  );
  return mapProjectRow(rows[0]);
}

export async function deleteProject(id) {
  const { rowCount } = await query('DELETE FROM projects WHERE id = $1', [id]);
  return rowCount > 0;
}