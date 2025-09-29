import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/jobs/[id] - Get specific job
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
          message: 'Invalid job ID'
        },
        { status: 400 }
      );
    }

    const job = await db.collection('jobs')
      .findOne({ _id: new ObjectId(id) });
    
    if (!job) {
      return NextResponse.json(
        {
          success: false,
          message: 'Job not found'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: job,
      message: 'Job retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching job:', error);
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