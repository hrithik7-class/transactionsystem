// middleware/auth.ts
// Authentication middleware for protected routes

import { NextRequest, NextResponse } from 'next/server';

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

export async function authMiddleware(request: NextRequest): Promise<AuthUser | null> {
  // Get auth token from header
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return null;
  }

  // TODO: Verify token and get user from database
  // For now, return a placeholder
  try {
    // Placeholder - replace with actual JWT verification
    const user: AuthUser = {
      id: 'user-id-placeholder',
      email: 'user@example.com',
      role: 'user',
    };
    return user;
  } catch {
    return null;
  }
}

export async function requireAuth(request: NextRequest): Promise<AuthUser> {
  const user = await authMiddleware(request);
  
  if (!user) {
    throw new Error('Unauthorized');
  }
  
  return user;
}

export async function requireAdmin(request: NextRequest): Promise<AuthUser> {
  const user = await authMiddleware(request);
  
  if (!user || user.role !== 'admin') {
    throw new Error('Admin access required');
  }
  
  return user;
}

export default authMiddleware;
