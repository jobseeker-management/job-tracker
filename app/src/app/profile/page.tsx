'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  _id: string;
  full_name: string;
  email: string;
  phone_number?: string;
  headline?: string;
  location?: string;
  website?: string;
  linkedin_url?: string;
  github_url?: string;
  bio?: string;
  skills?: string[];
  experience?: string[];
  education?: string[];
  created_at: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    headline: '',
    location: '',
    website: '',
    linkedin_url: '',
    github_url: '',
    bio: '',
    skills: '',
    experience: '',
    education: ''
  });
  const router = useRouter();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    setFormData({
      full_name: parsedUser.full_name || '',
      email: parsedUser.email || '',
      phone_number: parsedUser.phone_number || '',
      headline: parsedUser.headline || '',
      location: parsedUser.location || '',
      website: parsedUser.website || '',
      linkedin_url: parsedUser.linkedin_url || '',
      github_url: parsedUser.github_url || '',
      bio: parsedUser.bio || '',
      skills: parsedUser.skills ? parsedUser.skills.join(', ') : '',
      experience: parsedUser.experience ? parsedUser.experience.join('\n') : '',
      education: parsedUser.education ? parsedUser.education.join('\n') : ''
    });
    setLoading(false);
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/users/${user?._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          full_name: formData.full_name,
          phone_number: formData.phone_number,
          headline: formData.headline,
          location: formData.location,
          website: formData.website,
          linkedin_url: formData.linkedin_url,
          github_url: formData.github_url,
          bio: formData.bio,
          skills: formData.skills ? formData.skills.split(',').map(s => s.trim()).filter(s => s) : [],
          experience: formData.experience ? formData.experience.split('\n').filter(s => s.trim()) : [],
          education: formData.education ? formData.education.split('\n').filter(s => s.trim()) : []
        }),
      });

      const data = await response.json();

      if (data.success) {
        const updatedUser = data.data;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setEditing(false);
      } else {
        setError(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-xl">J</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Job Tracker</h1>
                  <p className="text-sm text-gray-500">Job Application Manager</p>
                </div>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">
                    {user?.full_name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
                  <p className="text-xs text-gray-500">{user?.headline || 'Job Seeker'}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="text-gray-400 hover:text-gray-600 text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex">
          {/* Sidebar */}
          <aside className="w-64 bg-white rounded-lg shadow-sm p-6 mr-8 h-fit">
            <nav className="space-y-2">
              <Link href="/" className="flex items-center space-x-3 text-gray-600 hover:text-purple-600 px-3 py-2 rounded-lg hover:bg-purple-50">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                <span>Dashboard</span>
              </Link>
              <Link href="/profile" className="flex items-center space-x-3 text-purple-600 bg-purple-50 px-3 py-2 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Profile</span>
              </Link>
              <Link href="/add-application" className="flex items-center space-x-3 text-gray-600 hover:text-purple-600 px-3 py-2 rounded-lg hover:bg-purple-50">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Add Application</span>
              </Link>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="mb-8 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Profile</h1>
                <p className="text-gray-600">Manage your personal information and professional details</p>
              </div>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Edit Profile
                </button>
              )}
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                {error}
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm">
              {editing ? (
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                  {/* Profile Header */}
                  <div className="pb-6 border-b border-gray-200">
                    <div className="flex items-center space-x-6">
                      <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-2xl font-medium">
                          {formData.full_name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">
                              Full Name *
                            </label>
                            <input
                              type="text"
                              name="full_name"
                              id="full_name"
                              required
                              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                              value={formData.full_name}
                              onChange={handleChange}
                            />
                          </div>
                          <div>
                            <label htmlFor="headline" className="block text-sm font-medium text-gray-700">
                              Professional Headline
                            </label>
                            <input
                              type="text"
                              name="headline"
                              id="headline"
                              placeholder="e.g., Frontend Developer"
                              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                              value={formData.headline}
                              onChange={handleChange}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        id="email"
                        disabled
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500 sm:text-sm"
                        value={formData.email}
                      />
                      <p className="mt-1 text-xs text-gray-500">Email cannot be changed</p>
                    </div>
                    <div>
                      <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone_number"
                        id="phone_number"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                        value={formData.phone_number}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        id="location"
                        placeholder="e.g., Jakarta, Indonesia"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                        value={formData.location}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="website" className="block text-sm font-medium text-gray-700">
                        Website
                      </label>
                      <input
                        type="url"
                        name="website"
                        id="website"
                        placeholder="https://yourwebsite.com"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                        value={formData.website}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  {/* Social Links */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="linkedin_url" className="block text-sm font-medium text-gray-700">
                        LinkedIn Profile
                      </label>
                      <input
                        type="url"
                        name="linkedin_url"
                        id="linkedin_url"
                        placeholder="https://linkedin.com/in/yourprofile"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                        value={formData.linkedin_url}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <label htmlFor="github_url" className="block text-sm font-medium text-gray-700">
                        GitHub Profile
                      </label>
                      <input
                        type="url"
                        name="github_url"
                        id="github_url"
                        placeholder="https://github.com/yourusername"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                        value={formData.github_url}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                      Professional Bio
                    </label>
                    <textarea
                      name="bio"
                      id="bio"
                      rows={4}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                      placeholder="Tell us about yourself, your experience, and career goals..."
                      value={formData.bio}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Skills */}
                  <div>
                    <label htmlFor="skills" className="block text-sm font-medium text-gray-700">
                      Skills
                    </label>
                    <input
                      type="text"
                      name="skills"
                      id="skills"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                      placeholder="JavaScript, React, Node.js, etc. (comma-separated)"
                      value={formData.skills}
                      onChange={handleChange}
                    />
                    <p className="mt-1 text-xs text-gray-500">Separate skills with commas</p>
                  </div>

                  {/* Experience */}
                  <div>
                    <label htmlFor="experience" className="block text-sm font-medium text-gray-700">
                      Work Experience
                    </label>
                    <textarea
                      name="experience"
                      id="experience"
                      rows={4}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                      placeholder="List your work experience (one per line)"
                      value={formData.experience}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Education */}
                  <div>
                    <label htmlFor="education" className="block text-sm font-medium text-gray-700">
                      Education
                    </label>
                    <textarea
                      name="education"
                      id="education"
                      rows={3}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                      placeholder="List your education (one per line)"
                      value={formData.education}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-6">
                  {/* Profile View */}
                  <div className="pb-6 border-b border-gray-200">
                    <div className="flex items-center space-x-6">
                      <div className="w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-2xl font-medium">
                          {user?.full_name?.charAt(0) || 'U'}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{user?.full_name}</h2>
                        <p className="text-lg text-gray-600">{user?.headline || 'Job Seeker'}</p>
                        {user?.location && (
                          <p className="text-sm text-gray-500 flex items-center mt-1">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {user.location}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 space-y-6">
                    {/* Contact Information */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-500">Email</p>
                          <p className="mt-1 text-sm text-gray-900">{user?.email}</p>
                        </div>
                        {user?.phone_number && (
                          <div>
                            <p className="text-sm font-medium text-gray-500">Phone</p>
                            <p className="mt-1 text-sm text-gray-900">{user.phone_number}</p>
                          </div>
                        )}
                        {user?.website && (
                          <div>
                            <p className="text-sm font-medium text-gray-500">Website</p>
                            <a
                              href={user.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 text-sm text-purple-600 hover:text-purple-500"
                            >
                              {user.website}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Social Links */}
                    {(user?.linkedin_url || user?.github_url) && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Social Profiles</h3>
                        <div className="flex space-x-4">
                          {user?.linkedin_url && (
                            <a
                              href={user.linkedin_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-600 hover:text-purple-500"
                            >
                              LinkedIn
                            </a>
                          )}
                          {user?.github_url && (
                            <a
                              href={user.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-purple-600 hover:text-purple-500"
                            >
                              GitHub
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Bio */}
                    {user?.bio && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">About</h3>
                        <p className="text-gray-700 leading-relaxed">{user.bio}</p>
                      </div>
                    )}

                    {/* Skills */}
                    {user?.skills && user.skills.length > 0 && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Skills</h3>
                        <div className="flex flex-wrap gap-2">
                          {user.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Experience */}
                    {user?.experience && user.experience.length > 0 && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Experience</h3>
                        <ul className="space-y-2">
                          {user.experience.map((exp, index) => (
                            <li key={index} className="text-gray-700">
                              • {exp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Education */}
                    {user?.education && user.education.length > 0 && (
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Education</h3>
                        <ul className="space-y-2">
                          {user.education.map((edu, index) => (
                            <li key={index} className="text-gray-700">
                              • {edu}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}