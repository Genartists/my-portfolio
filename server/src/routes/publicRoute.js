import { Router } from 'express';
import {
  getPublishedProjectBySlug,
  getPublishedProjects,
} from '../models/projectModel.js';

const router = Router();

// GET /api/public - List all published projects
router.get('/', async (req, res) => {
  try {
    const data = await getPublishedProjects();
    res.json(data);
  } catch (err) {
    console.error('Error fetching projects:', err);
    res.status(500).json({ error: 'Failed to load projects' });
  }
});

// GET /api/public/:slug - Get single published project by slug
router.get('/:slug', async (req, res) => {
  try {
    const project = await getPublishedProjectBySlug(req.params.slug);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    console.error('Error fetching project:', err);
    res.status(500).json({ error: 'Failed to load project' });
  }
});

export default router;
