// backend/src/routes/auth.js

import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validateRequest, loginSchema } from '../middleware/validation.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'd9c1f83a72d54a2cbb9f9c46d0d4d3f0d86f6e1a72b246e7b53e32a8f4d12a91';

// Login
router.post('/login', (req, res, next) => {
  console.log('=== LOGIN REQUEST DEBUG ===');
  console.log('Raw body:', req.body);
  console.log('Email value:', req.body?.email);
  console.log('Email type:', typeof req.body?.email);
  console.log('Email length:', req.body?.email?.length);
  console.log('Password:', req.body?.password ? '[HIDDEN]' : 'undefined');
  console.log('Body keys:', Object.keys(req.body));
  console.log('JSON stringify:', JSON.stringify(req.body));
  console.log('========================');
  next();
 }, validateRequest(loginSchema), async (req, res) => {
  try {
    console.log('Login request body:', req.body);
    const { email, password } = req.body;

    // Find user with tenant info
    const user = await req.prisma.user.findUnique({
      where: { email },
      include: {
        tenant: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign(
      { 
        userId: user.id, 
        tenantId: user.tenantId,
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Return user info without password
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const { password: _, ...userWithoutPassword } = req.user;
    res.json({ user: userWithoutPassword });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;