import { Router } from 'express';
import {
  createProject,
  deleteProject,
  getAllProjects,
  getProjectById,
  updateProject,
} from '../models/projectModel.js';
import { getSiteProfile, upsertSiteProfile } from '../models/profileModel.js';
import {
  handleResumePdfUpload,
  handleSingleMediaUpload,
} from '../middleware/uploadMedia.js';
import { parseId, validateProjectPayload } from '../utils/projectValidation.js';
import { validateProfilePayload } from '../utils/profileValidation.js';

const router = Router();

// GET /api/admin/me - Verify active admin session
router.get('/me', (req, res) => {
  res.json({ authenticated: true, admin: req.admin });
});

// POST /api/admin/upload - Upload a project image/video or avatar image
router.post('/upload', handleSingleMediaUpload, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided' });
  }
  const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
  res.status(201).json({
    mediaUrl: `/uploads/${req.file.filename}`,
    mediaType,
    originalName: req.file.originalname,
  });
});

// POST /api/admin/upload-resume - Upload a resume PDF
router.post('/upload-resume', handleResumePdfUpload, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No PDF file provided' });
  }
  res.status(201).json({
    resumeUrl: `/uploads/${req.file.filename}`,
    originalName: req.file.originalname,
  });
});

// GET /api/admin/profile - Fetch editable profile config
router.get('/profile', async (_req, res) => {
  try {
    const profile = await getSiteProfile();
    res.json(profile);
  } catch (err) {
    console.error('Error fetching admin profile:', err);
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

// PUT & PATCH /api/admin/profile - Save editable profile config
async function handleUpdateProfile(req, res) {
  const { data, error } = validateProfilePayload(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const saved = await upsertSiteProfile(data);
    res.json(saved);
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
}

router.put('/profile', handleUpdateProfile);
router.patch('/profile', handleUpdateProfile);

// GET /api/admin/projects - List all projects (including archived)
router.get('/projects', async (_req, res) => {
  try {
    const projects = await getAllProjects();
    res.json(projects);
  } catch (err) {
    console.error('Error fetching admin projects:', err);
    res.status(500).json({ error: 'Failed to load projects' });
  }
});

// GET /api/admin/projects/:id - Get a single project by ID
router.get('/projects/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid project ID' });
  }

  try {
    const project = await getProjectById(id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error('Error fetching project by ID:', err);
    res.status(500).json({ error: 'Failed to load project' });
  }
});

// POST /api/admin/projects - Create a new project
router.post('/projects', async (req, res) => {
  const { data, error } = validateProjectPayload(req.body, { isCreate: true });
  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const created = await createProject(data);
    res.status(201).json(created);
  } catch (err) {
    console.error('Error creating project:', err);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// PUT & PATCH /api/admin/projects/:id - Update an existing project
async function handleUpdateProject(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid project ID' });
  }

  const { data, error } = validateProjectPayload(req.body, { isCreate: false });
  if (error) {
    return res.status(400).json({ error });
  }
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ error: 'No valid fields provided for update' });
  }

  try {
    const updated = await updateProject(id, data);
    if (!updated) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(updated);
  } catch (err) {
    console.error('Error updating project:', err);
    res.status(500).json({ error: 'Failed to update project' });
  }
}

router.put('/projects/:id', handleUpdateProject);
router.patch('/projects/:id', handleUpdateProject);

// DELETE /api/admin/projects/:id - Delete a project
router.delete('/projects/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid project ID' });
  }

  try {
    const deleted = await deleteProject(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ deleted: true, id });
  } catch (err) {
    console.error('Error deleting project:', err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

export default router;
