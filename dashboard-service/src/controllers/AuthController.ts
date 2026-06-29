import { Request, Response } from 'express';
import { generateToken } from '../auth/jwt';
import { logger } from '../utils/logger';

export class AuthController {
  static async login(req: Request, res: Response) {
    const { username, password } = req.body;

    // Mock database for Part 1 scope
    const users: Record<string, { role: string; id: number; pass: string }> = {
      'admin': { role: 'ADMIN', id: 1, pass: 'admin' },
      'faculty': { role: 'FACULTY', id: 2, pass: 'faculty' },
      'viewer': { role: 'VIEWER', id: 3, pass: 'viewer' },
      'newuser': { role: 'VIEWER', id: 4, pass: 'newuser' },
    };

    const user = users[username];

    if (user && password === user.pass) {
      const token = generateToken({ id: user.id, role: user.role, username });
      logger.info(`${user.role} logged in successfully`);
      return res.json({ token, user: { username, role: user.role } });
    }

    logger.warn(`Failed login attempt for user: ${username}`);
    return res.status(401).json({ error: 'Invalid credentials' });
  }
}
