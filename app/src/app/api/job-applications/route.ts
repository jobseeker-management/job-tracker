import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/job-applications - Get user's job applications
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    console.log('API called with user_id:', userId); // Debug log

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: 'User ID is required'
      }, { status: 400 });
    }

    // Validate ObjectId
    if (!ObjectId.isValid(userId)) {
      console.log('Invalid ObjectId:', userId); // Debug log
      return NextResponse.json({
        success: false,
        message: 'Invalid user ID format'
      }, { status: 400 });
    }

    const db = await getDb();
    console.log('Database connected successfully'); // Debug log
    
    // Get applications for user - try both string and ObjectId
    let applications;
    try {
      // First try with ObjectId
      applications = await db.collection('job_applications')
        .find({ user_id: new ObjectId(userId) })
        .toArray();
      
      console.log('Found applications with ObjectId:', applications.length); // Debug log
      
      // If no results, try with string
      if (applications.length === 0) {
        applications = await db.collection('job_applications')
          .find({ user_id: userId })
          .toArray();
        console.log('Found applications with string:', applications.length); // Debug log
      }
    } catch (findError) {
      console.error('Error finding applications:', findError);
      return NextResponse.json({
        success: false,
        message: 'Error querying database'
      }, { status: 500 });
    }

    console.log('Applications found:', applications); // Debug log

    return NextResponse.json({
      success: true,
      data: applications,
      message: 'Applications retrieved successfully'
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

// POST /api/job-applications - Add new job application
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const body = await request.json();
    
    const { user_id, user_name, job_title, company, status, notes } = body;
    
    if (!user_id || !user_name || !job_title || !company?.name) {
      return NextResponse.json(
        {
          success: false,
          message: 'User ID, user name, job title, and company name are required'
        },
        { status: 400 }
      );
    }

    const newApplication = {
      user_id: new ObjectId(user_id),
      user_name,
      job_title,
      company,
      status: status || 'Applied',
      applied_date: new Date(),
      last_updated: new Date(),
      notes: notes || null
    };

    const result = await db.collection('job_applications').insertOne(newApplication);
    
    const createdApplication = await db.collection('job_applications').findOne({
      _id: result.insertedId
    });
    
    return NextResponse.json(
      {
        success: true,
        data: createdApplication,
        message: 'Job application added successfully'
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating job application:', error);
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
