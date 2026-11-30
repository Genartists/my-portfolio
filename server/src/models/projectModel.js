import { query } from "../db/pool.js";

function mapProjectRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    heading: row.heading,
    tagline: row.tagline, // optional field for a short tagline
    status: row.status,
    isPublished: row.is_published, // boolean indicating if the project is published
    description: row.description,
    architecture: row.architecture, // optional field for architecture details
    outcome: row.outcome, // optional field for project outcome
    techStack: row.tech_stack,
    mediaUrl: row.media_url,
    mediaType: row.media_type, // Choose between 'image' or 'video'
    liveUrl: row.live_url, // optional URL of the live project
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
     ORDER BY sort_order ASC, id ASC`,
  );
  return rows.map(mapProjectRow);
}

// Public detail route
export async function getPublishedProjectById(id) {
  const { rows } = await query(
    `SELECT * FROM projects
     WHERE id = $1 AND is_published = TRUE`,
    [id],
  );
  return mapProjectRow(rows[0]);
}

// Admin route
export async function getAllProjects() {
  const { rows } = await query(
    `SELECT * FROM projects
     ORDER BY sort_order ASC, id ASC`,
  );
  return rows.map(mapProjectRow);
}

export async function getProjectById(id) {
  const { rows } = await query(
    `SELECT * FROM projects
     WHERE id = $1`,
    [id],
  );
  return mapProjectRow(rows[0]);
}

export async function createProject(data) {
  const { rows } = await query(
    `INSERT INTO projects (
      heading, tagline, status, is_published,
      description, architecture, outcome, tech_stack,
      media_url, media_type, live_url, repo_url, date_label, sort_order
    ) VALUES (
      $1, $2, $3, $4,
      $5, $6, $7, $8,
      $9, $10, $11, $12, $13, $14
    )
    RETURNING *`,
    [
      data.heading,
      data.tagline ?? "",
      data.status ?? "completed",
      data.isPublished ?? true,
      data.description,
      data.architecture ?? "",
      data.outcome ?? "",
      data.techStack ?? [],
      data.mediaUrl ?? null,
      data.mediaType ?? "image",
      data.liveUrl ?? null,
      data.repoUrl ?? null,
      data.dateLabel ?? "",
      data.sortOrder ?? 0,
    ],
  );
  return mapProjectRow(rows[0]);
}

export async function updateProject(id, data) {
  const { rows } = await query(
    `UPDATE projects SET
      heading = COALESCE($1, heading),
      tagline = COALESCE($2, tagline),
      status = COALESCE($3, status),
      is_published = COALESCE($4, is_published),
      description = COALESCE($5, description),
      architecture = COALESCE($6, architecture),
      outcome = COALESCE($7, outcome),
      tech_stack = COALESCE($8, tech_stack),
      media_url = COALESCE($9, media_url),
      media_type = COALESCE($10, media_type),
      live_url = COALESCE($11, live_url),
      repo_url = COALESCE($12, repo_url),
      date_label = COALESCE($13, date_label),
      sort_order = COALESCE($14, sort_order)
    WHERE id = $15
    RETURNING *`,
    [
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
    ],
  );
  return mapProjectRow(rows[0]);
}

export async function deleteProject(id) {
  const { rowCount } = await query("DELETE FROM projects WHERE id = $1", [id]);
  return rowCount > 0;
}
