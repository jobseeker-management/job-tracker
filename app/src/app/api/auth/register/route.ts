import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import bcrypt from 'bcrypt';

// POST /api/auth/register - User registration
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const body = await request.json();
    
    const { full_name, email, password, phone_number, headline } = body;
    
    // Validate required fields
    if (!full_name || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Full name, email, and password are required'
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please enter a valid email address'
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
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = {
      full_name,
      email,
      password: hashedPassword,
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
        data: {
          user: createdUser,
          message: 'Account created successfully'
        },
        message: 'Registration successful'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error during registration:', error);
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