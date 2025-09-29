'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Job {
  _id: string;
  title: string;
  description: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  job_type: string;
  requirements?: string;
  benefits?: string;
  status: string;
  posted_date: string;
  deadline?: string;
  company_id: string;
  company?: {
    _id: string;
    name: string;
    description?: string;
    website?: string;
    logo_url?: string;
    industry?: string;
  };
}

export default function JobDetailPage({ params }: { params: { id: string } }) {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applicationSuccess, setApplicationSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Fetch job details
    fetchJobDetails();
  }, [params.id]);

  const fetchJobDetails = async () => {
    try {
      const response = await fetch(`/api/jobs/${params.id}`);
      const data = await response.json();
      
      if (data.success) {
        setJob(data.data);
      } else {
        setError('Job not found');
      }
    } catch (error) {
      console.error('Error fetching job details:', error);
      setError('Failed to fetch job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setApplying(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/job-applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          job_id: params.id,
          company_id: job?.company_id,
          job_title: job?.title,
          status: 'applied'
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setApplicationSuccess(true);
      } else {
        alert(data.message || 'Failed to apply');
      }
    } catch (error) {
      console.error('Error applying for job:', error);
      alert('Failed to apply for job');
    } finally {
      setApplying(false);
    }
  };

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Negotiable';
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    if (min) return `From $${min.toLocaleString()}`;
    if (max) return `Up to $${max.toLocaleString()}`;
    return 'Negotiable';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The job you are looking for does not exist.'}</p>
          <Link
            href="/"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <Link href="/" className="text-2xl font-bold text-gray-900 hover:text-indigo-600">
                Portal Job
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <Link
                  href="/dashboard"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Job Details */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {job.company?.logo_url ? (
                      <img
                        className="h-16 w-16 rounded-full"
                        src={job.company.logo_url}
                        alt={job.company.name}
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-full bg-indigo-500 flex items-center justify-center">
                        <span className="text-white font-medium text-xl">
                          {job.company?.name?.charAt(0) || 'C'}
                        </span>
                      </div>
                    )}
                    <div className="ml-4">
                      <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                      <p className="text-lg text-gray-600">{job.company?.name}</p>
                      {job.company?.industry && (
                        <p className="text-sm text-gray-500">{job.company.industry}</p>
                      )}
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    job.status === 'active' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {job.status}
                  </span>
                </div>
              </div>
              
              <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Location</dt>
                    <dd className="mt-1 text-sm text-gray-900">{job.location}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Job Type</dt>
                    <dd className="mt-1 text-sm text-gray-900">{job.job_type}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Salary</dt>
                    <dd className="mt-1 text-sm text-gray-900">{formatSalary(job.salary_min, job.salary_max)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Posted Date</dt>
                    <dd className="mt-1 text-sm text-gray-900">{formatDate(job.posted_date)}</dd>
                  </div>
                  {job.deadline && (
                    <div className="sm:col-span-2">
                      <dt className="text-sm font-medium text-gray-500">Application Deadline</dt>
                      <dd className="mt-1 text-sm text-gray-900">{formatDate(job.deadline)}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Job Description</h3>
                <div className="prose max-w-none text-gray-700">
                  <p>{job.description}</p>
                </div>
              </div>

              {job.requirements && (
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Requirements</h3>
                  <div className="prose max-w-none text-gray-700">
                    <p>{job.requirements}</p>
                  </div>
                </div>
              )}

              {job.benefits && (
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Benefits</h3>
                  <div className="prose max-w-none text-gray-700">
                    <p>{job.benefits}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <div className="px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Apply for this job</h3>
                {applicationSuccess ? (
                  <div className="mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
                    Application submitted successfully!
                  </div>
                ) : (
                  <div className="mt-4">
                    {user ? (
                      <button
                        onClick={handleApply}
                        disabled={applying || job.status !== 'active'}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {applying ? 'Applying...' : 'Apply Now'}
                      </button>
                    ) : (
                      <div className="text-center">
                        <p className="text-sm text-gray-500 mb-4">Please login to apply for this job</p>
                        <Link
                          href="/login"
                          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Login to Apply
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Company Info */}
            {job.company && (
              <div className="mt-6 bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">About the Company</h3>
                  <div className="mt-4">
                    <h4 className="font-medium text-gray-900">{job.company.name}</h4>
                    {job.company.description && (
                      <p className="mt-2 text-sm text-gray-600">{job.company.description}</p>
                    )}
                    {job.company.website && (
                      <div className="mt-4">
                        <a
                          href={job.company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 hover:text-indigo-500 text-sm"
                        >
                          Visit Company Website →
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}