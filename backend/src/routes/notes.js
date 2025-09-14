// backend/src/routes/notes.js

import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { ensureTenantIsolation } from '../middleware/tenantIsolation.js';
import { validateRequest, noteSchema, noteUpdateSchema } from '../middleware/validation.js';

const router = express.Router();

// Apply authentication and tenant isolation to all routes
router.use(authenticateToken);
router.use(ensureTenantIsolation);

// Get all notes for tenant
router.get('/', async (req, res) => {
  try {
    const notes = await req.prisma.note.findMany({
      where: {
        tenantId: req.tenantId
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({ notes });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get specific note
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const note = await req.prisma.note.findFirst({
      where: {
        id,
        tenantId: req.tenantId
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      }
    });

    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.json({ note });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create note
router.post('/', validateRequest(noteSchema), async (req, res) => {
  try {
    const { title, content } = req.body;

    // Check subscription limits
    const tenant = await req.prisma.tenant.findUnique({
      where: { id: req.tenantId }
    });

    if (tenant.subscriptionPlan === 'FREE') {
      const noteCount = await req.prisma.note.count({
        where: { tenantId: req.tenantId }
      });

      if (noteCount >= 3) {
        return res.status(403).json({ 
          error: 'Free plan limit reached. Maximum 3 notes allowed.',
          code: 'SUBSCRIPTION_LIMIT_REACHED'
        });
      }
    }

    const note = await req.prisma.note.create({
      data: {
        title,
        content,
        userId: req.user.id,
        tenantId: req.tenantId
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.status(201).json({ note });
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update note
router.put('/:id', validateRequest(noteUpdateSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if note exists and belongs to tenant
    const existingNote = await req.prisma.note.findFirst({
      where: {
        id,
        tenantId: req.tenantId
      }
    });

    if (!existingNote) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const note = await req.prisma.note.update({
      where: { id },
      data: {
        ...updates,
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        }
      }
    });

    res.json({ note });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete note
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if note exists and belongs to tenant
    const existingNote = await req.prisma.note.findFirst({
      where: {
        id,
        tenantId: req.tenantId
      }
    });

    if (!existingNote) {
      return res.status(404).json({ error: 'Note not found' });
    }

    await req.prisma.note.delete({
      where: { id }
    });

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;