import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/dashboard/stats - Get dashboard statistics for user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    console.log('Dashboard stats API called with user_id:', userId); // Debug log

    if (!userId) {
      return NextResponse.json({
        success: false,
        message: 'User ID is required'
      }, { status: 400 });
    }

    // Validate ObjectId
    if (!ObjectId.isValid(userId)) {
      console.log('Invalid ObjectId in stats:', userId); // Debug log
      return NextResponse.json({
        success: false,
        message: 'Invalid user ID format'
      }, { status: 400 });
    }

    const db = await getDb();
    console.log('Database connected for stats'); // Debug log
    
    // Get applications - try both ObjectId and string
    let applications;
    try {
      applications = await db.collection('job_applications')
        .find({ user_id: new ObjectId(userId) })
        .toArray();
      
      if (applications.length === 0) {
        applications = await db.collection('job_applications')
          .find({ user_id: userId })
          .toArray();
      }
    } catch (findError) {
      console.error('Error finding applications for stats:', findError);
      return NextResponse.json({
        success: false,
        message: 'Error querying database for stats'
      }, { status: 500 });
    }

    console.log('Applications for stats:', applications.length); // Debug log

    // Calculate stats
    const totalApplications = applications.length;
    const activeApplications = applications.filter(app => 
      !['Rejected', 'Offering'].includes(app.status)
    ).length;
    
    const interviews = applications.filter(app => 
      ['HR Interview', 'User Interview', 'Technical Test'].includes(app.status)
    ).length;
    
    const offers = applications.filter(app => app.status === 'Offering').length;
    const rejections = applications.filter(app => app.status === 'Rejected').length;

    // This month applications
    const currentDate = new Date();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const thisMonth = applications.filter(app => {
      const appliedDate = new Date(app.applied_date);
      return appliedDate >= firstDayOfMonth;
    }).length;

    const stats = {
      totalApplications,
      activeApplications,
      interviews,
      offers,
      rejections,
      thisMonth
    };

    console.log('Dashboard stats calculated:', stats); // Debug log

    return NextResponse.json({
      success: true,
      data: {
        stats
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch dashboard stats',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}