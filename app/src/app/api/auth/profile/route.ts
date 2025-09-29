import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';
import { verifyToken } from '@/utils/jwt';

// GET /api/auth/profile - Get current user profile using JWT token
export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    
    // Get Authorization header
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          message: 'Authorization token required. Please provide Bearer token.'
        },
        { status: 401 }
      );
    }

    // Extract token from "Bearer <token>"
    const token = authHeader.substring(7);
    
    // Verify JWT token
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid or expired token'
        },
        { status: 401 }
      );
    }

    // Get user from database using userId from token
    const user = await db.collection('users').findOne(
      { _id: new ObjectId(decoded.userId) },
      { projection: { password: 0 } }
    );
    
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'User not found'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: user,
      message: 'Profile retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}