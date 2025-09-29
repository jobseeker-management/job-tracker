import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/job-applications/[id] - Get specific job application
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
          message: 'Invalid application ID'
        },
        { status: 400 }
      );
    }

    const application = await db.collection('job_applications')
      .findOne({ _id: new ObjectId(id) });
    
    if (!application) {
      return NextResponse.json(
        {
          success: false,
          message: 'Application not found'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: application,
      message: 'Application retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching job application:', error);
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

// PUT /api/job-applications/[id] - Update job application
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
          message: 'Invalid application ID'
        },
        { status: 400 }
      );
    }

    const { job_title, company, status, notes } = body;
    
    if (!job_title || !company?.name) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job title and company name are required'
        },
        { status: 400 }
      );
    }

    const updateData = {
      job_title,
      company,
      status,
      notes,
      last_updated: new Date()
    };

    const result = await db.collection('job_applications').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Application not found'
        },
        { status: 404 }
      );
    }

    const updatedApplication = await db.collection('job_applications')
      .findOne({ _id: new ObjectId(id) });
    
    return NextResponse.json({
      success: true,
      data: updatedApplication,
      message: 'Application updated successfully'
    });
  } catch (error) {
    console.error('Error updating job application:', error);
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

// DELETE /api/job-applications/[id] - Delete job application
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
          message: 'Invalid application ID'
        },
        { status: 400 }
      );
    }

    const result = await db.collection('job_applications')
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Application not found'
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Application deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting job application:', error);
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
