import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';

export interface JwtPayload {
  userId: string;
  email: string;
  full_name: string;
  iat: number;
  exp: number;
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return decoded;
  } catch (error) {
    console.error('JWT verification failed:', error);
    return null;
  }
}

export function generateToken(payload: { userId: string; email: string; full_name: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}