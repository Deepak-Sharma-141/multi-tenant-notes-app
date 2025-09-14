// backend/src/routes/tenants.js

import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Upgrade tenant subscription (Admin only)
router.post('/:slug/upgrade', authenticateToken, requireRole(['ADMIN']), async (req, res) => {
  try {
    const { slug } = req.params;

    // Find tenant
    const tenant = await req.prisma.tenant.findUnique({
      where: { slug }
    });

    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    // Verify admin belongs to this tenant
    if (req.user.tenantId !== tenant.id) {
      return res.status(403).json({ error: 'Access denied to this tenant' });
    }

    // Check if already on Pro plan
    if (tenant.subscriptionPlan === 'PRO') {
      return res.status(400).json({ error: 'Tenant is already on Pro plan' });
    }

    // Upgrade to Pro
    const updatedTenant = await req.prisma.tenant.update({
      where: { id: tenant.id },
      data: {
        subscriptionPlan: 'PRO',
        updatedAt: new Date()
      }
    });

    res.json({ 
      message: 'Subscription upgraded successfully',
      tenant: updatedTenant
    });
  } catch (error) {
    console.error('Upgrade subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
      