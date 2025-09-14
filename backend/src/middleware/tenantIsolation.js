// backend/src/middleware/tenantIsolation.js

export const ensureTenantIsolation = (req, res, next) => {
  if (!req.tenantId) {
    return res.status(403).json({ error: 'Tenant context required' });
  }
  next();
};