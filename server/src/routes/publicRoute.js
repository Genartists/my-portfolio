import { Router } from 'express';
import {
  getPublishedProjectById,
  getPublishedProjects,
} from '../models/projectModel.js';
import { parseId } from '../utils/projectValidation.js';

const router = Router();

async function handleListProjects(_req, res) {
  try {
    const data = await getPublishedProjects();
    res.json(data);
  } catch (err) {
    console.error('Error fetching projects:', err);
    res.status(500).json({ error: 'Failed to load projects' });
  }
}

async function handleGetProjectById(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'Invalid project ID' });
  }

  try {
    const project = await getPublishedProjectById(id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error('Error fetching project:', err);
    res.status(500).json({ error: 'Failed to load project' });
  }
}

// Primary routes matching client/src/api/portfolioAPI.ts
router.get('/projects', handleListProjects);
router.get('/projects/:id', handleGetProjectById);

// Compatibility aliases
router.get('/', handleListProjects);
router.get('/:id', handleGetProjectById);

export default router;
