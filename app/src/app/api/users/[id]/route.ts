import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/users/[id] - Get user profile
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getDb();
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid user ID'
        },
        { status: 400 }
      );
    }

    const user = await db.collection('users')
      .findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
    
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
      message: 'User profile retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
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

// PUT /api/users/[id] - Update user profile
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getDb();
    const body = await request.json();
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid user ID'
        },
        { status: 400 }
      );
    }

    const { 
      full_name, 
      phone_number, 
      headline, 
      location, 
      website, 
      linkedin_url, 
      github_url, 
      bio, 
      skills, 
      experience, 
      education 
    } = body;
    
    if (!full_name) {
      return NextResponse.json(
        {
          success: false,
          message: 'Full name is required'
        },
        { status: 400 }
      );
    }

    const updateData = {
      full_name,
      phone_number: phone_number || null,
      headline: headline || null,
      location: location || null,
      website: website || null,
      linkedin_url: linkedin_url || null,
      github_url: github_url || null,
      bio: bio || null,
      skills: skills || [],
      experience: experience || [],
      education: education || [],
      updated_at: new Date()
    };

    const result = await db.collection('users').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'User not found'
        },
        { status: 404 }
      );
    }

    const updatedUser = await db.collection('users')
      .findOne({ _id: new ObjectId(id) }, { projection: { password: 0 } });
    
    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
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

// DELETE /api/users/[id] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const db = await getDb();
    const { id } = await params;
    
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid user ID format'
        },
        { status: 400 }
      );
    }

    const result = await db.collection('users').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'User not found'
        },
        { status: 404 }
      );
    }

    // Also delete related job applications
    await db.collection('job_applications').deleteMany({ user_id: new ObjectId(id) });

    return NextResponse.json({
      success: true,
      message: 'User and related applications deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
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
