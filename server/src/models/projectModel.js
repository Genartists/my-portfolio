import { query } from '../db/pool.js';

const FIELD_TO_COLUMN = {
  projectName: 'project_name',
  description: 'description',
  techStack: 'tech_stack',
  status: 'status',
  repoUrl: 'repo_url',
  mediaUrl: 'media_url',
  mediaType: 'media_type',
};

function mapProjectRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    projectName: row.project_name,
    description: row.description,
    techStack: row.tech_stack ?? [],
    status: row.status,
    repoUrl: row.repo_url ?? null,
    mediaUrl: row.media_url ?? null,
    mediaType: row.media_type,
  };
}

// Public routes (non-archived projects)
export async function getPublishedProjects() {
  const { rows } = await query(
    `SELECT * FROM projects
     WHERE status != 'archived'
     ORDER BY id ASC`
  );
  return rows.map(mapProjectRow);
}

export async function getPublishedProjectById(id) {
  const { rows } = await query(
    `SELECT * FROM projects
     WHERE id = $1 AND status != 'archived'`,
    [id]
  );
  return mapProjectRow(rows[0]);
}

// Admin routes (all projects including archived)
export async function getAllProjects() {
  const { rows } = await query(
    `SELECT * FROM projects
     ORDER BY id ASC`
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
       project_name, description, tech_stack,
       status, repo_url, media_url, media_type
     ) VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.projectName,
      data.description,
      data.techStack ?? [],
      data.status ?? 'completed',
      data.repoUrl ?? null,
      data.mediaUrl ?? null,
      data.mediaType ?? 'image',
    ]
  );
  return mapProjectRow(rows[0]);
}

export async function updateProject(id, data) {
  const setClauses = [];
  const values = [];

  for (const [field, column] of Object.entries(FIELD_TO_COLUMN)) {
    if (data[field] !== undefined) {
      values.push(data[field]);
      setClauses.push(`${column} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return getProjectById(id);
  }

  values.push(id);
  const { rows } = await query(
    `UPDATE projects
     SET ${setClauses.join(', ')}
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );
  return mapProjectRow(rows[0]);
}

export async function deleteProject(id) {
  const { rowCount } = await query('DELETE FROM projects WHERE id = $1', [id]);
  return rowCount > 0;
}
