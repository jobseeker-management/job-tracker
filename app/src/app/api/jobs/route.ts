import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/database/config/mongodb';
import { ObjectId } from 'mongodb';

// GET /api/jobs - Get all jobs
export async function GET(request: NextRequest) {
  try {
    const db = await getDb();
    const url = new URL(request.url);
    
    // Get query parameters
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const company = url.searchParams.get('company');
    const location = url.searchParams.get('location');
    const jobType = url.searchParams.get('job_type');
    
    // Build filter
    const filter: Record<string, unknown> = {};
    if (company) filter['company.name'] = new RegExp(company, 'i');
    if (location) filter.location = new RegExp(location, 'i');
    if (jobType) filter.job_type = jobType;
    
    // Calculate skip
    const skip = (page - 1) * limit;
    
    // Get jobs with pagination
    const jobs = await db.collection('jobs')
      .find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();
    
    // Get total count
    const total = await db.collection('jobs').countDocuments(filter);
    
    return NextResponse.json({
      success: true,
      data: {
        jobs,
        pagination: {
          current_page: page,
          total_pages: Math.ceil(total / limit),
          total_items: total,
          items_per_page: limit
        }
      },
      message: 'Jobs retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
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

// POST /api/jobs - Create new job
export async function POST(request: NextRequest) {
  try {
    const db = await getDb();
    const body = await request.json();
    
    const { title, company, location, job_type, description, requirements, salary_range } = body;
    
    // Validation
    if (!title || !company?.name || !location || !job_type) {
      return NextResponse.json(
        {
          success: false,
          message: 'Title, company name, location, and job type are required'
        },
        { status: 400 }
      );
    }
    
    const newJob = {
      title,
      company,
      location,
      job_type,
      description,
      requirements,
      salary_range,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    const result = await db.collection('jobs').insertOne(newJob);
    
    const createdJob = await db.collection('jobs')
      .findOne({ _id: result.insertedId });
    
    return NextResponse.json({
      success: true,
      data: createdJob,
      message: 'Job created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating job:', error);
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