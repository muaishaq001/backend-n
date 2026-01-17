import { Router } from 'express';
import {
  getAllCollaborators,
  getCollaboratorById,
  createCollaborator,
  updateCollaborator,
  deleteCollaborator
} from '../controllers/collaboratorController';

const router = Router();

// GET /api/collaborators - Get all collaborators (with optional filtering by type)
router.get('/', getAllCollaborators);

// GET /api/collaborators/:id - Get collaborator by ID
router.get('/:id', getCollaboratorById);

// POST /api/collaborators - Create new collaborator
router.post('/', createCollaborator);

// PUT /api/collaborators/:id - Update collaborator
router.put('/:id', updateCollaborator);

// DELETE /api/collaborators/:id - Delete collaborator
router.delete('/:id', deleteCollaborator);

export default router;
