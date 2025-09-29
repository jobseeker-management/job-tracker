'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: formData.full_name,
          email: formData.email,
          password: formData.password
        }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        router.push('/');
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Register Form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-20 xl:px-24 bg-white">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="mb-8">
            <div className="flex items-center mb-8">
              <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center mr-3">
                <span className="text-white font-bold text-lg">J</span>
              </div>
              <span className="text-2xl font-bold text-gray-900">Job Tracker</span>
            </div>
            
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Hello,
            </h1>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Get Started
            </h2>
            <p className="text-gray-500 text-lg">
              Create your account to start managing your job applications
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <input
                id="full_name"
                name="full_name"
                type="text"
                autoComplete="name"
                required
                className="appearance-none relative block w-full px-4 py-4 border border-gray-200 rounded-xl placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base bg-gray-50"
                placeholder="Full Name"
                value={formData.full_name}
                onChange={handleChange}
              />
            </div>

            <div>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-4 py-4 border border-gray-200 rounded-xl placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base bg-gray-50"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                className="appearance-none relative block w-full px-4 py-4 border border-gray-200 rounded-xl placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base bg-gray-50"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                className="appearance-none relative block w-full px-4 py-4 border border-gray-200 rounded-xl placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base bg-gray-50"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-base font-semibold rounded-xl text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Account...
                  </div>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>

            <div className="text-center">
              <p className="text-base text-gray-600">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-semibold text-purple-600 hover:text-purple-500"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:block relative flex-1 bg-gradient-to-br from-purple-400 via-purple-500 to-blue-500">
        {/* Clouds */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Cloud 1 */}
          <div className="absolute top-8 left-8 w-32 h-16 bg-white bg-opacity-90 rounded-full"></div>
          <div className="absolute top-12 left-12 w-24 h-12 bg-white bg-opacity-90 rounded-full"></div>
          <div className="absolute top-10 left-20 w-28 h-14 bg-white bg-opacity-90 rounded-full"></div>

          {/* Cloud 2 */}
          <div className="absolute top-4 right-4 w-40 h-20 bg-white bg-opacity-80 rounded-full"></div>
          <div className="absolute top-8 right-8 w-32 h-16 bg-white bg-opacity-80 rounded-full"></div>
          <div className="absolute top-6 right-16 w-36 h-18 bg-white bg-opacity-80 rounded-full"></div>

          {/* Cloud 3 */}
          <div className="absolute bottom-12 left-4 w-28 h-14 bg-white bg-opacity-75 rounded-full"></div>
          <div className="absolute bottom-16 left-8 w-20 h-10 bg-white bg-opacity-75 rounded-full"></div>
          <div className="absolute bottom-14 left-16 w-24 h-12 bg-white bg-opacity-75 rounded-full"></div>

          {/* Cloud 4 */}
          <div className="absolute bottom-8 right-12 w-36 h-18 bg-white bg-opacity-70 rounded-full"></div>
          <div className="absolute bottom-12 right-16 w-28 h-14 bg-white bg-opacity-70 rounded-full"></div>
          <div className="absolute bottom-10 right-24 w-32 h-16 bg-white bg-opacity-70 rounded-full"></div>
        </div>

        {/* Main Illustration */}
        <div className="relative z-10 flex items-center justify-center h-full">
          <div className="relative">
            {/* Phone */}
            <div className="relative">
              {/* Phone Frame */}
              <div className="w-80 h-96 bg-gray-900 rounded-3xl p-1 shadow-2xl transform rotate-6">
                <div className="w-full h-full bg-gradient-to-br from-pink-400 to-purple-600 rounded-3xl relative overflow-hidden">
                  {/* Phone Screen Content */}
                  <div className="absolute top-8 left-8 right-8">
                    <div className="w-3 h-3 bg-gray-800 rounded-full mb-4"></div>
                    <div className="space-y-2">
                      <div className="w-6 h-1 bg-white bg-opacity-30 rounded"></div>
                      <div className="w-8 h-1 bg-white bg-opacity-30 rounded"></div>
                      <div className="w-4 h-1 bg-white bg-opacity-30 rounded"></div>
                    </div>
                  </div>

                  {/* User Profile Icon - Different from login */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 border-4 border-white border-opacity-40 rounded-full flex items-center justify-center">
                      <div className="w-16 h-16 border-3 border-white border-opacity-60 rounded-full flex items-center justify-center">
                        <svg className="w-10 h-10 text-white opacity-80" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Bottom text area */}
                  <div className="absolute bottom-8 left-8 right-8 text-center">
                    <div className="w-full h-1 bg-white bg-opacity-40 rounded mb-2"></div>
                    <div className="w-3/4 h-1 bg-white bg-opacity-30 rounded mx-auto"></div>
                  </div>
                </div>
              </div>

              {/* Person - Similar to login but different pose */}
              <div className="absolute -bottom-16 -left-12">
                <div className="relative">
                  {/* Body */}
                  <div className="w-16 h-20 bg-yellow-400 rounded-t-3xl rounded-b-lg transform -rotate-12"></div>
                  
                  {/* Head */}
                  <div className="absolute -top-8 left-2 w-12 h-12 bg-orange-200 rounded-full"></div>
                  
                  {/* Hair */}
                  <div className="absolute -top-12 left-1 w-14 h-8 bg-gray-800 rounded-t-full"></div>
                  
                  {/* Arm pointing up - Different gesture */}
                  <div className="absolute top-2 -right-6 w-8 h-12 bg-yellow-400 rounded-full transform rotate-12"></div>
                  
                  {/* Legs */}
                  <div className="absolute -bottom-8 left-1 w-6 h-12 bg-white rounded-b-full"></div>
                  <div className="absolute -bottom-8 left-9 w-6 h-12 bg-white rounded-b-full"></div>
                  
                  {/* Feet */}
                  <div className="absolute -bottom-12 left-0 w-8 h-4 bg-gray-800 rounded-full"></div>
                  <div className="absolute -bottom-12 left-8 w-8 h-4 bg-gray-800 rounded-full"></div>

                  {/* Bag */}
                  <div className="absolute top-6 -left-2 w-6 h-8 bg-gray-700 rounded-lg transform rotate-12"></div>
                </div>
              </div>

              {/* Plus Icon - Different from login checkmark */}
              <div className="absolute -top-8 -left-16">
                <div className="w-20 h-20 bg-white rounded-full shadow-lg flex items-center justify-center">
                  <svg className="w-10 h-10 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              {/* Key Icon - Different from login lock */}
              <div className="absolute -bottom-8 right-8">
                <div className="w-16 h-20 bg-white rounded-xl shadow-lg flex items-center justify-center">
                  <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                  <div className="w-6 h-3 bg-purple-400 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}