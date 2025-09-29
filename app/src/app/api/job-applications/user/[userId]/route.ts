import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/job-applications/user/[userId] - Get job applications by user ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const db = await getDb();
    const { userId } = await params; // Add this line to await params
    
    // Validate ObjectId
    if (!ObjectId.isValid(userId)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid user ID format'
        },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await db.collection('users').findOne(
      { _id: new ObjectId(userId) },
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
    }    const jobApplications = await db.collection('job_applications').aggregate([
      { $match: { user_id: new ObjectId(userId) } },
      {
        $lookup: {
          from: 'companies',
          localField: 'company_id',
          foreignField: '_id',
          as: 'company'
        }
      },
      {
        $lookup: {
          from: 'jobs',
          localField: 'job_id',
          foreignField: '_id',
          as: 'job'
        }
      },
      { $unwind: { path: '$company', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } },
      { $sort: { created_at: -1 } }
    ]).toArray();

    return NextResponse.json({
      success: true,
      data: {
        user: user,
        applications: jobApplications
      },
      message: `Job applications for ${user.full_name} retrieved successfully`
    });
  } catch (error) {
    console.error('Error fetching user job applications:', error);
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
