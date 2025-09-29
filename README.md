# Job Portal API Routes

This document provides a complete overview of all API routes available in the Job Portal application.

## Base URL
```
http://localhost:3000/api
```

## Authentication Routes

### Register User
**POST** `/api/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "full_name": "string (required)",
  "email": "string (required, valid email)",
  "password": "string (required, min 6 characters)",
  "phone_number": "string (optional)",
  "headline": "string (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone_number": "+1234567890",
    "headline": "Software Developer"
  },
  "message": "User registered successfully"
}
```

### Login User
**POST** `/api/auth/login`

Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "full_name": "John Doe",
      "email": "john@example.com"
    },
    "token": "jwt_token_here"
  },
  "message": "Login successful"
}
```

### Get Current User Profile
**GET** `/api/auth/profile`

Get current user profile using JWT token.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone_number": "+1234567890",
    "headline": "Software Developer"
  },
  "message": "Profile retrieved successfully"
}
```

## User Management Routes

### Get All Users
**GET** `/api/users`

Retrieve all users (excludes passwords).

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "user_id",
      "full_name": "John Doe",
      "email": "john@example.com",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "message": "Users retrieved successfully"
}
```

### Create New User
**POST** `/api/users`

Create a new user account.

**Request Body:**
```json
{
  "full_name": "string (required)",
  "email": "string (required)",
  "password": "string (required, min 6 characters)",
  "phone_number": "string (optional)",
  "headline": "string (optional)"
}
```

### Get User by ID
**GET** `/api/users/[id]`

Get specific user profile by ID.

**Parameters:**
- `id`: User ID (ObjectId)

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "full_name": "John Doe",
    "email": "john@example.com",
    "phone_number": "+1234567890"
  },
  "message": "User profile retrieved successfully"
}
```

### Update User Profile
**PUT** `/api/users/[id]`

Update user profile information.

**Parameters:**
- `id`: User ID (ObjectId)

**Request Body:**
```json
{
  "full_name": "string (optional)",
  "phone_number": "string (optional)",
  "headline": "string (optional)"
}
```

### Delete User
**DELETE** `/api/users/[id]`

Delete user and all related job applications.

**Parameters:**
- `id`: User ID (ObjectId)

**Response:**
```json
{
  "success": true,
  "message": "User and related applications deleted successfully"
}
```

## Job Application Routes

### Get User's Job Applications
**GET** `/api/job-applications`

Get all job applications for a specific user.

**Query Parameters:**
- `user_id`: User ID (ObjectId, required)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "application_id",
      "user_id": "user_id",
      "user_name": "John Doe",
      "job_title": "Software Engineer",
      "company": {
        "name": "Tech Corp",
        "location": "New York"
      },
      "status": "Applied",
      "applied_date": "2024-01-01T00:00:00.000Z",
      "last_updated": "2024-01-01T00:00:00.000Z",
      "notes": "Applied through company website"
    }
  ],
  "message": "Applications retrieved successfully"
}
```

### Create Job Application
**POST** `/api/job-applications`

Add a new job application.

**Request Body:**
```json
{
  "user_id": "string (required, ObjectId)",
  "user_name": "string (required)",
  "job_title": "string (required)",
  "company": {
    "name": "string (required)",
    "location": "string (optional)"
  },
  "status": "string (optional, default: 'Applied')",
  "notes": "string (optional)"
}
```

**Status Options:**
- `Applied`
- `HR Interview`
- `User Interview` 
- `Technical Test`
- `Offering`
- `Rejected`

### Get Specific Job Application
**GET** `/api/job-applications/[id]`

Get details of a specific job application.

**Parameters:**
- `id`: Application ID (ObjectId)

### Update Job Application
**PUT** `/api/job-applications/[id]`

Update job application details.

**Parameters:**
- `id`: Application ID (ObjectId)

**Request Body:**
```json
{
  "job_title": "string (required)",
  "company": {
    "name": "string (required)",
    "location": "string (optional)"
  },
  "status": "string (optional)",
  "notes": "string (optional)"
}
```

### Delete Job Application
**DELETE** `/api/job-applications/[id]`

Delete a specific job application.

**Parameters:**
- `id`: Application ID (ObjectId)

### Get Job Applications by User ID
**GET** `/api/job-applications/user/[userId]`

Get all job applications for a specific user with detailed information.

**Parameters:**
- `userId`: User ID (ObjectId)

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "full_name": "John Doe",
      "email": "john@example.com"
    },
    "applications": [
      {
        "_id": "application_id",
        "job_title": "Software Engineer",
        "company": { "name": "Tech Corp" },
        "status": "Applied"
      }
    ]
  },
  "message": "Job applications for John Doe retrieved successfully"
}
```

## Dashboard Routes

### Get Dashboard Statistics
**GET** `/api/dashboard/stats`

Get dashboard statistics for a specific user.

**Query Parameters:**
- `user_id`: User ID (ObjectId, required)

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalApplications": 25,
      "activeApplications": 15,
      "interviews": 8,
      "offers": 2,
      "rejections": 8,
      "thisMonth": 5
    }
  }
}
```

**Statistics Breakdown:**
- `totalApplications`: Total number of applications submitted
- `activeApplications`: Applications not in 'Rejected' or 'Offering' status
- `interviews`: Applications in 'HR Interview', 'User Interview', or 'Technical Test' status
- `offers`: Applications with 'Offering' status
- `rejections`: Applications with 'Rejected' status  
- `thisMonth`: Applications submitted in the current month

## Error Responses

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (optional)"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created successfully
- `400`: Bad request (validation errors)
- `401`: Unauthorized (invalid/missing token)
- `404`: Resource not found
- `500`: Internal server error

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

The token is obtained from the [`/api/auth/login`](src/app/api/auth/login/route.ts) endpoint and should be stored securely on the client side.

## Database Collections

The application uses MongoDB with the following main collections:
- `users`: User account information
- `job_applications`: Job application records

## Related Files

- **Database Config**: [src/database/config/mongodb.ts](src/database/config/mongodb.ts)
- **JWT Utils**: Referenced in [src/app/api/auth/profile/route.ts](src/app/api/auth/profile/route.ts)
- **Route Definitions**: [.next/types/routes.d.ts](.next/types/routes.d.ts)