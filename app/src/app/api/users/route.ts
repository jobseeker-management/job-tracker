import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import bcrypt from 'bcrypt';

// GET /api/users - Get all users
export async function GET() {
  try {
    const db = await getDb();
    // Don't return password in response for security
    const users = await db.collection('users')
      .find({}, { projection: { password: 0 } })
      .sort({ created_at: -1 })
      .toArray();
    
    return NextResponse.json({
      success: true,
      data: users,
      message: 'Users retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching users:', error);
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

// POST /api/users - Create new user
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const body = await request.json();
    
    const { full_name, email, password, phone_number, headline } = body;
    const plainPassword = password;
    
    if (!full_name || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Full name, email, and password are required'
        },
        { status: 400 }
      );
    }

    // Validate password strength (minimum 6 characters)
    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: 'Password must be at least 6 characters long'
        },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email already exists'
        },
        { status: 400 }
      );
    }
    // Hash password with bcrypt
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);

    const newUser = {
      full_name,
      email,
      password: hashedPassword, // Store hashed password instead of plain password
      phone_number: phone_number || null,
      headline: headline || null,
      created_at: new Date()
    };

    const result = await db.collection('users').insertOne(newUser);
    
    // Return user without password
    const createdUser = await db.collection('users').findOne(
      { _id: result.insertedId },
      { projection: { password: 0 } }
    );
    
    return NextResponse.json(
      {
        success: true,
        data: createdUser,
        message: 'User created successfully'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating user:', error);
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
