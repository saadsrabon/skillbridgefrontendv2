# SkillBridge Backend API Documentation

> Complete API reference for the SkillBridge tutoring platform backend

**Base URL:** `http://localhost:5000`  
**API Version:** 1.0.0  
**Last Updated:** January 30, 2026

---

## Table of Contents

1. [Authentication](#authentication)
   - [Sign Up & Sign In](#better-auth-endpoints)
   - [Email Verification](#verify-email)
   - [Password Management](#forgot-password)
   - [OAuth - Google](#oauth---google-sign-in)
   - [Session Management](#session-management)
   - [Additional Auth Features](#additional-auth-features)
2. [API Endpoints](#api-endpoints)
   - [Authentication & Profile](#authentication--profile)
   - [Subjects](#subjects)
   - [Availability Slots](#availability-slots)
   - [Bookings](#bookings)
3. [Error Handling](#error-handling)
4. [Response Format](#response-format)
5. [Status Codes](#status-codes)

---

## Authentication

The SkillBridge API uses **Better Auth** for authentication with email/password and Google OAuth support. Better Auth handles session management, email verification, and social authentication.

### Better Auth Endpoints

#### Sign Up with Email

Create a new user account with email and password.

```
POST /api/auth/sign-up/email
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "STUDENT" (optional, defaults to STUDENT),
  "phone": "+1234567890" (optional),
  "image": "https://example.com/avatar.jpg" (optional)
}

Response: 200 OK
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "STUDENT",
    "phone": "+1234567890",
    "image": "https://example.com/avatar.jpg",
    "createdAt": "2026-01-30T14:00:00Z"
  },
  "session": {
    "id": "session-id",
    "token": "session-token",
    "expiresAt": "2026-02-13T14:00:00Z"
  }
}
```

**Notes:**

- Email verification link is automatically sent after sign up
- User must verify email before auto sign-in
- Password must be at least 8 characters
- Verification email contains a clickable link with token

**Authentication Required:** NO

**Response Codes:**

- 200 - Account created successfully
- 400 - Validation error (invalid email, weak password, etc.)
- 409 - Email already exists

---

#### Sign In with Email

Authenticate user with email and password.

```
POST /api/auth/sign-in/email
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "STUDENT",
    "emailVerified": true,
    "createdAt": "2026-01-30T14:00:00Z"
  },
  "session": {
    "id": "session-id",
    "token": "session-token",
    "expiresAt": "2026-02-13T14:00:00Z"
  }
}
```

**Notes:**

- User must have verified their email to sign in
- Session token should be stored in httpOnly cookie or secure storage
- Token expires in 14 days by default

**Authentication Required:** NO

**Response Codes:**

- 200 - Sign in successful
- 401 - Invalid email or password
- 400 - Validation error

---

#### Verify Email

Verify user email address using the verification token.

```
POST /api/auth/verify-email
Content-Type: application/json

Request Body:
{
  "token": "verification-token-from-email"
}

Response: 200 OK
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "emailVerified": true,
    "createdAt": "2026-01-30T14:00:00Z"
  },
  "session": {
    "id": "session-id",
    "token": "session-token",
    "expiresAt": "2026-02-13T14:00:00Z"
  }
}
```

**Notes:**

- Token is sent in email verification link
- Token expires in 1 hour
- Auto sign-in happens after verification
- Session is automatically created

**Authentication Required:** NO

**Response Codes:**

- 200 - Email verified successfully
- 400 - Invalid or expired token
- 409 - Email already verified

---

#### Resend Verification Email

Resend verification email to user.

```
POST /api/auth/resend-verification-email
Content-Type: application/json

Request Body:
{
  "email": "user@example.com"
}

Response: 200 OK
{
  "message": "Verification email sent",
  "email": "user@example.com"
}
```

**Notes:**

- Use if user didn't receive original verification email
- New verification link will be generated
- Previous tokens become invalid

**Authentication Required:** NO

**Response Codes:**

- 200 - Email sent successfully
- 400 - User not found or already verified
- 429 - Too many requests (rate limited)

---

#### Sign Out

Sign out the current user and invalidate session.

```
POST /api/auth/sign-out
Authorization: Bearer <session-token>
Content-Type: application/json

Response: 200 OK
{
  "message": "Signed out successfully"
}
```

**Notes:**

- Session token is invalidated
- Clear session token from client storage
- User can sign in again immediately after

**Authentication Required:** YES

**Response Codes:**

- 200 - Sign out successful
- 401 - Invalid or expired session

---

#### Get Session

Get current session information.

```
GET /api/auth/session
Authorization: Bearer <session-token>
Content-Type: application/json

Response: 200 OK
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "STUDENT",
    "emailVerified": true,
    "createdAt": "2026-01-30T14:00:00Z"
  },
  "session": {
    "id": "session-id",
    "token": "session-token",
    "expiresAt": "2026-02-13T14:00:00Z"
  }
}
```

**Notes:**

- Useful to validate current session
- Check user role and permissions
- Verify session hasn't expired

**Authentication Required:** YES

**Response Codes:**

- 200 - Session is valid
- 401 - Invalid or expired session

---

#### Forgot Password

Request password reset link.

```
POST /api/auth/forgot-password
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "redirectUrl": "https://yourapp.com/reset-password" (optional)
}

Response: 200 OK
{
  "message": "Password reset email sent",
  "email": "user@example.com"
}
```

**Notes:**

- Reset link is sent to user's email
- Link contains a token valid for 1 hour
- User will use this token to reset password

**Authentication Required:** NO

**Response Codes:**

- 200 - Email sent successfully
- 400 - User not found
- 429 - Too many requests (rate limited)

---

#### Reset Password

Reset password using the reset token from email.

```
POST /api/auth/reset-password
Content-Type: application/json

Request Body:
{
  "token": "reset-token-from-email",
  "password": "newPassword123"
}

Response: 200 OK
{
  "message": "Password reset successfully",
  "user": {
    "id": "user-id",
    "email": "user@example.com"
  }
}
```

**Notes:**

- Token is sent in password reset email
- Token expires in 1 hour
- New password must be at least 8 characters
- Old sessions remain valid

**Authentication Required:** NO

**Response Codes:**

- 200 - Password reset successfully
- 400 - Invalid or expired token
- 422 - Password requirements not met

---

#### Change Password

Change password for authenticated user.

```
POST /api/auth/change-password
Authorization: Bearer <session-token>
Content-Type: application/json

Request Body:
{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456"
}

Response: 200 OK
{
  "message": "Password changed successfully",
  "user": {
    "id": "user-id",
    "email": "user@example.com"
  }
}
```

**Notes:**

- Must provide current password for security
- New password must be at least 8 characters
- Different from current password

**Authentication Required:** YES

**Response Codes:**

- 200 - Password changed successfully
- 400 - Current password is incorrect
- 422 - Password requirements not met

---

### OAuth - Google Sign In

#### Initiate Google OAuth

Redirect user to Google OAuth consent screen.

```
GET /api/auth/signin/google
Query Parameters:
  - callbackURL: https://yourapp.com/auth/google/callback (optional)

Response: 302 Redirect to Google OAuth screen
```

**Notes:**

- Redirect user to this URL
- User will be prompted to sign in with Google
- After authentication, redirected back to callbackURL

**Authentication Required:** NO

---

#### Google OAuth Callback Handler

Handle Google OAuth callback.

```
GET /api/auth/callback/google
Query Parameters:
  - code: authorization-code-from-google
  - state: state-parameter

Response: 200 OK (or redirect)
{
  "user": {
    "id": "user-id",
    "email": "user@gmail.com",
    "name": "John Doe",
    "image": "https://lh3.googleusercontent.com/...",
    "emailVerified": true,
    "createdAt": "2026-01-30T14:00:00Z"
  },
  "session": {
    "id": "session-id",
    "token": "session-token",
    "expiresAt": "2026-02-13T14:00:00Z"
  }
}
```

**Notes:**

- Handled automatically by Better Auth
- Creates user account if first time
- Email is automatically verified for Google accounts
- Session is automatically created

**Authentication Required:** NO

---

#### Connect Google Account (Link Existing Account)

Link Google account to existing user account.

```
POST /api/auth/social/connect
Authorization: Bearer <session-token>
Content-Type: application/json

Request Body:
{
  "provider": "google",
  "providerId": "google-user-id"
}

Response: 200 OK
{
  "message": "Google account linked successfully",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "socialAccounts": [
      {
        "provider": "google",
        "providerId": "google-user-id",
        "email": "user@gmail.com",
        "name": "John Doe"
      }
    ]
  }
}
```

**Notes:**

- Links Google account to existing user
- User can sign in with both email and Google
- One Google account per user

**Authentication Required:** YES

**Response Codes:**

- 200 - Account linked successfully
- 400 - Google account already linked
- 409 - Google account already connected to another user

---

### Authentication Headers

Include authentication token in request headers:

```
Authorization: Bearer <session-token>
```

Or use cookies (automatically handled by Better Auth):

```
Cookie: session=<session-token>
```

---

### Session Management

Sessions are automatically managed by Better Auth. Important details:

| Property         | Value                   |
| ---------------- | ----------------------- |
| Session Duration | 14 days                 |
| Token Type       | HTTP-only secure cookie |
| Auto-refresh     | Yes, before expiration  |
| CSRF Protection  | Enabled                 |

---

### Additional Auth Features

#### Update User Profile

Update user information (name, image, etc).

```
PATCH /api/auth/user
Authorization: Bearer <session-token>
Content-Type: application/json

Request Body:
{
  "name": "New Name",
  "image": "https://example.com/new-avatar.jpg",
  "phone": "+1234567890"
}

Response: 200 OK
{
  "user": {
    "id": "user-id",
    "name": "New Name",
    "image": "https://example.com/new-avatar.jpg",
    "phone": "+1234567890"
  }
}
```

**Authentication Required:** YES

---

#### Delete Account

Permanently delete user account and all data.

```
DELETE /api/auth/user
Authorization: Bearer <session-token>
Content-Type: application/json

Request Body:
{
  "password": "current-password"
}

Response: 200 OK
{
  "message": "Account deleted successfully"
}
```

**Notes:**

- Requires current password for security
- All user data will be deleted
- Action is irreversible
- Session is automatically invalidated

**Authentication Required:** YES

**Response Codes:**

- 200 - Account deleted successfully
- 401 - Invalid password
- 403 - Cannot delete admin account

---

## API Endpoints

### Authentication & Profile

#### Browse Tutors (Filterable)

Filterable tutor browsing endpoint.

```
GET /profiles/tutors?q=&subjectId=&categoryId=&minRate=&maxRate=&minRating=&sort=&page=&limit=
```

**Query Parameters (optional):**

- `q`: search string (name/email/headline/bio)
- `subjectId`: filter tutors by subject
- `categoryId`: filter tutors by category (via subject category)
- `minRate`, `maxRate`: hourly rate range
- `minRating`: minimum rating
- `sort`: `newest` | `rating_desc` | `rate_asc` | `rate_desc`
- `page`, `limit`

**Authentication Required:** NO (Public)

#### Create Profile

Create a student or tutor profile after registration.

```
POST /profiles/create-profile
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "role": "STUDENT" | "TUTOR",
  "bio": "Brief description",
  "profileImage": "url",
  "qualifications": "string",
  "experience": "number",
  "hourlyRate": "number" (for tutors)
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "profile-id",
    "userId": "user-id",
    "role": "STUDENT",
    "bio": "Brief description",
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** YES (STUDENT, TUTOR, ADMIN)

---

#### Get Current Profile

Get the authenticated user's profile information.

```
GET /profiles/me
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "profile-id",
    "userId": "user-id",
    "role": "STUDENT",
    "bio": "Brief description",
    "profileImage": "url",
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** YES (STUDENT, TUTOR, ADMIN)

---

#### Update Profile

Update the authenticated user's profile information.

```
PATCH /profiles/update-profile
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "bio": "Updated description",
  "profileImage": "new-url",
  "qualifications": "new-qualifications",
  "experience": 5,
  "hourlyRate": 50
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "profile-id",
    "userId": "user-id",
    "role": "STUDENT",
    "bio": "Updated description",
    "updatedAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** YES (STUDENT, TUTOR, ADMIN)

---

### Subjects

#### Create Subject

Create a new subject (Admin and Tutor only).

```
POST /subject/create-subject
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "name": "Mathematics",
  "slug": "mathematics",
  "categoryId": "category-id" (optional)
}

Response: 201 Created
{
  "message": "Subject created successfully",
  "subject": {
    "id": "subject-id",
    "name": "Mathematics",
    "slug": "mathematics",
    "categoryId": "category-id",
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** YES (ADMIN, TUTOR)

---

#### Get All Subjects

Get all available subjects.

```
GET /subject/
Content-Type: application/json

Response: 200 OK
{
  "message": "Subjects retrieved successfully",
  "subjects": [
    {
      "id": "subject-1",
      "name": "Mathematics",
      "slug": "mathematics",
      "categoryId": "category-id",
      "category": { "id": "category-id", "name": "STEM", "slug": "stem" }
    }
  ]
}
```

**Authentication Required:** NO (Public)

---

#### Get Subject by ID

Get details of a specific subject.

```
GET /subject/subject/:id
Content-Type: application/json

Response: 200 OK
{
  "message": "Subject retrieved successfully",
  "subject": {
    "id": "subject-id",
    "name": "Mathematics",
    "slug": "mathematics",
    "categoryId": "category-id",
    "category": { "id": "category-id", "name": "STEM", "slug": "stem" },
    "tutorCategories": [
      {
        "tutorId": "tutor-1",
        "tutor": {
          "id": "tutor-1",
          "userId": "user-id"
        }
      }
    ]
  }
}
```

---

### Categories

Mounted on: **`/categories`**

#### List Categories (Public)

```
GET /categories?includeSubjects=true|false
```

#### Get Category by ID (Public)

```
GET /categories/:id?includeSubjects=true|false
```

#### Create Category (Admin)

```
POST /categories
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "STEM",
  "slug": "stem"
}
```

#### Update Category (Admin)

```
PATCH /categories/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Name",
  "slug": "new-slug"
}
```

#### Delete Category (Admin)

```
DELETE /categories/:id
Authorization: Bearer <token>
```

---

### Admin (User Management)

Mounted on: **`/admin`**

#### List Users (Admin)

```
GET /admin/users?q=&role=&status=&page=&limit=
```

#### Get User by ID (Admin)

```
GET /admin/users/:userId
```

#### Update User Status (Admin)

```
PATCH /admin/users/:userId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "ACTIVE" | "SUSPENDED" | "BANNED"
}
```

#### Update User Role (Admin)

```
PATCH /admin/users/:userId/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "STUDENT" | "TUTOR" | "ADMIN"
}
```

**Authentication Required:** NO (Public)

---

#### Get Tutor's Subjects

Get all subjects taught by a specific tutor.

```
GET /subject/tutor-subjects/:tutorId
Content-Type: application/json

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "ts-1",
      "tutorId": "tutor-1",
      "subject": {
        "id": "subject-1",
        "name": "Mathematics"
      }
    }
  ]
}
```

**Authentication Required:** NO (Public)

---

#### Assign Subject to Tutor

Assign a subject to a tutor.

```
POST /subject/assign-subject
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "tutorId": "tutor-id",
  "subjectId": "subject-id"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "tutor-subject-id",
    "tutorId": "tutor-id",
    "subjectId": "subject-id",
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** YES (TUTOR, ADMIN)

---

#### Update Subject Details

Update subject information.

```
PATCH /subject/update-subject/:id
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "name": "Advanced Mathematics",
  "description": "University level mathematics"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "subject-id",
    "name": "Advanced Mathematics",
    "description": "University level mathematics",
    "updatedAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** YES (ADMIN, TUTOR)

---

#### Remove Subject from Tutor

Remove a subject assignment from a tutor.

```
POST /subject/remove-subject
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "tutorId": "tutor-id",
  "subjectId": "subject-id"
}

Response: 200 OK
{
  "success": true,
  "message": "Subject removed from tutor successfully"
}
```

**Authentication Required:** YES (ADMIN, TUTOR)

---

#### Delete Subject

Delete a subject (Admin only).

```
DELETE /subject/delete-subject/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Subject deleted successfully"
}
```

**Authentication Required:** YES (ADMIN)

---

### Availability Slots

#### Create Availability Slot

Create a new availability slot for a tutor.

```
POST /slots/
Content-Type: application/json

Request Body:
{
  "startTime": "2026-02-01T14:00:00Z",
  "endTime": "2026-02-01T15:00:00Z"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "slot-123",
    "tutorId": "tutor-123",
    "startTime": "2026-02-01T14:00:00Z",
    "endTime": "2026-02-01T15:00:00Z",
    "isBooked": false,
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Validation Rules:**

- `endTime` must be after `startTime`
- No overlapping slots for the same tutor
- Tutor must exist

**Authentication Required:** YES (TUTOR, ADMIN)

**Notes:**

- If authenticated as **TUTOR**, the slot is created for the currently logged-in tutor (no `tutorId` needed).
- If authenticated as **ADMIN**, you may provide `tutorId` as either a tutor `userId` or `TutorProfile.id`.

---

#### Get Slot by ID

Get details of a specific availability slot.

```
GET /slots/:slotId
Content-Type: application/json

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "slot-123",
    "tutorId": "tutor-123",
    "startTime": "2026-02-01T14:00:00Z",
    "endTime": "2026-02-01T15:00:00Z",
    "isBooked": false,
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** NO

---

#### Update Availability Slot

Update an existing availability slot.

```
PATCH /slots/:slotId
Content-Type: application/json

Request Body:
{
  "startTime": "2026-02-01T15:00:00Z",
  "endTime": "2026-02-01T16:00:00Z"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "slot-123",
    "tutorId": "tutor-123",
    "startTime": "2026-02-01T15:00:00Z",
    "endTime": "2026-02-01T16:00:00Z",
    "isBooked": false,
    "updatedAt": "2026-01-30T14:00:00Z"
  }
}
```

**Validation Rules:**

- Cannot update a booked slot
- No overlapping slots after update
- End time must be after start time

**Authentication Required:** YES (TUTOR, ADMIN)

---

#### Delete Availability Slot

Delete an availability slot.

```
DELETE /slots/:slotId
Content-Type: application/json

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "slot-123",
    "tutorId": "tutor-123"
  }
}
```

**Validation Rules:**

- Cannot delete a booked slot

**Authentication Required:** YES (TUTOR, ADMIN)

---

#### Get Tutor's Availability Slots

Get all availability slots for a specific tutor.

```
GET /slots/tutors/:tutorId/slots
Content-Type: application/json

Query Parameters:
- includeBooked: boolean (default: true)

Examples:
GET /slots/tutors/tutor-123/slots
GET /slots/tutors/tutor-123/slots?includeBooked=false

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "slot-123",
      "tutorId": "tutor-123",
      "startTime": "2026-02-01T14:00:00Z",
      "endTime": "2026-02-01T15:00:00Z",
      "isBooked": false
    },
    {
      "id": "slot-124",
      "tutorId": "tutor-123",
      "startTime": "2026-02-01T15:00:00Z",
      "endTime": "2026-02-01T16:00:00Z",
      "isBooked": true
    }
  ]
}
```

**Authentication Required:** NO

---

#### Get Available Slots in Date Range

Get available (unbooked) slots for a tutor within a date range.

```
GET /slots/tutors/:tutorId/available
Content-Type: application/json

Query Parameters:
- startDate: ISO 8601 Date (required)
- endDate: ISO 8601 Date (required)

Example:
GET /slots/tutors/tutor-123/available?startDate=2026-02-01T00:00:00Z&endDate=2026-02-28T23:59:59Z

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "slot-123",
      "tutorId": "tutor-123",
      "startTime": "2026-02-01T14:00:00Z",
      "endTime": "2026-02-01T15:00:00Z",
      "isBooked": false
    }
  ]
}
```

**Authentication Required:** NO

---

### Bookings

#### Create Booking

Create a new booking to reserve a tutor's availability slot.

```
POST /bookings/
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "tutorId": "tutor-123",
  "studentId": "student-456",
  "availableSlotId": "slot-789",
  "price": 50
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "booking-101",
    "tutorId": "tutor-123",
    "studentId": "student-456",
    "availableSlotId": "slot-789",
    "status": "CONFIRMED",
    "price": 50,
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Validation Rules:**

- Tutor must exist and be active
- Student must exist and be active
- Availability slot must exist and belong to the tutor
- Slot must not be already booked
- Slot time must be in the future
- Tutor and student cannot be the same person
- Price must be non-negative

**Authentication Required:** YES (STUDENT, ADMIN)

---

#### Get Booking by ID

Get details of a specific booking.

```
GET /bookings/:bookingId
Authorization: Bearer <token>
Content-Type: application/json

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "booking-101",
    "tutorId": "tutor-123",
    "tutorId": "tutor-123",
    "studentId": "student-456",
    "availableSlotId": "slot-789",
    "status": "PENDING",
    "price": 50,
    "tutor": {
      "id": "tutor-123",
      "user": {
        "id": "user-1",
        "name": "John Doe",
        "email": "john@example.com"
      }
    },
    "student": {
      "id": "student-456",
      "user": {
        "id": "user-2",
        "name": "Jane Smith",
        "email": "jane@example.com"
      }
    },
    "availableSlot": {
      "id": "slot-789",
      "startTime": "2026-02-01T14:00:00Z",
      "endTime": "2026-02-01T15:00:00Z"
    },
    "createdAt": "2026-01-30T14:00:00Z"
  }
}
```

**Authentication Required:** YES (STUDENT, TUTOR, ADMIN)

---

#### Update Booking Status

Update the status of a booking.

```
PATCH /bookings/:bookingId/status
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "status": "CONFIRMED" | "PENDING" | "COMPLETED" | "CANCELLED"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "booking-101",
    "status": "CONFIRMED",
    "updatedAt": "2026-01-30T14:00:00Z"
  }
}
```

**Valid Status Transitions:**

- `PENDING` → `CONFIRMED`, `CANCELLED`
- `CONFIRMED` → `COMPLETED`, `CANCELLED`
- `COMPLETED` → (no transitions)
- `CANCELLED` → (no transitions)

**Note:** When cancelling a booking, the availability slot is automatically marked as unbooked.

**Authentication Required:** YES (TUTOR, ADMIN)

---

#### Cancel Booking

Cancel a booking and free up the availability slot.

```
DELETE /bookings/:bookingId/cancel
Authorization: Bearer <token>
Content-Type: application/json

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "booking-101",
    "status": "CANCELLED",
    "availableSlotId": "slot-789"
  }
}
```

**Validation Rules:**

- Cannot cancel a completed booking
- Cannot cancel an already cancelled booking

**Authentication Required:** YES (STUDENT, ADMIN)

---

#### Get Student's Bookings

Get all bookings for a specific student.

```
GET /bookings/student/:studentId
Content-Type: application/json

Query Parameters:
- status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" (optional)

Examples:
GET /bookings/student/student-456
GET /bookings/student/student-456?status=CONFIRMED

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "booking-101",
      "tutorId": "tutor-123",
      "studentId": "student-456",
      "status": "PENDING",
      "price": 50,
      "tutor": { ... },
      "availableSlot": { ... },
      "createdAt": "2026-01-30T14:00:00Z"
    }
  ]
}
```

**Authentication Required:** YES (STUDENT, ADMIN)

---

#### Get Tutor's Bookings

Get all bookings for a specific tutor.

```
GET /bookings/tutor/:tutorId
Content-Type: application/json

Query Parameters:
- status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" (optional)

Examples:
GET /bookings/tutor/tutor-123
GET /bookings/tutor/tutor-123?status=CONFIRMED

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "booking-101",
      "tutorId": "tutor-123",
      "studentId": "student-456",
      "status": "PENDING",
      "price": 50,
      "student": { ... },
      "availableSlot": { ... },
      "createdAt": "2026-01-30T14:00:00Z"
    }
  ]
}
```

**Authentication Required:** YES (TUTOR, ADMIN)

---

#### Get Bookings in Date Range

Get bookings within a date range (useful for analytics).

```
GET /bookings/range
Content-Type: application/json

Query Parameters:
- startDate: ISO 8601 Date (required)
- endDate: ISO 8601 Date (required)
- tutorId: string (optional)
- status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" (optional)

Example:
GET /bookings/range?startDate=2026-01-01T00:00:00Z&endDate=2026-02-28T23:59:59Z&tutorId=tutor-123&status=COMPLETED

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "booking-101",
      "tutorId": "tutor-123",
      "studentId": "student-456",
      "status": "COMPLETED",
      "price": 50,
      "createdAt": "2026-01-30T14:00:00Z"
    }
  ]
}
```

**Authentication Required:** YES (ADMIN)

---

## Error Handling

All endpoints return standardized error responses:

```json
{
  "success": false,
  "error": "Description of the error"
}
```

### Common Error Messages

| Error                               | Status Code | Description                              |
| ----------------------------------- | ----------- | ---------------------------------------- |
| `Missing required fields`           | 400         | Required fields are missing from request |
| `Invalid date format`               | 400         | Date is not in ISO 8601 format           |
| `Tutor not found`                   | 404         | Specified tutor does not exist           |
| `Student not found`                 | 404         | Specified student does not exist         |
| `Availability slot not found`       | 404         | Specified slot does not exist            |
| `Booking not found`                 | 404         | Specified booking does not exist         |
| `This slot is already booked`       | 400         | Cannot book an already booked slot       |
| `Cannot update a booked slot`       | 400         | Only unbooked slots can be updated       |
| `End time must be after start time` | 400         | Invalid time range                       |
| `Cannot transition from X to Y`     | 400         | Invalid booking status transition        |
| `Internal server error`             | 500         | Server-side error                        |

---

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    // Response data object or array
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message describing what went wrong"
}
```

---

## Status Codes

| Code | Meaning                                          |
| ---- | ------------------------------------------------ |
| 200  | OK - Request successful                          |
| 201  | Created - Resource created successfully          |
| 400  | Bad Request - Invalid input or validation error  |
| 401  | Unauthorized - Missing or invalid authentication |
| 403  | Forbidden - Insufficient permissions             |
| 404  | Not Found - Resource does not exist              |
| 500  | Internal Server Error - Server error             |

---

## Date Format

All dates in the API use **ISO 8601** format:

```
2026-01-30T14:30:00Z        // UTC timezone
2026-01-30T14:30:00         // Local time
2026-01-30                   // Date only
```

---

## User Roles

The API supports three user roles:

| Role      | Description     | Permissions                                              |
| --------- | --------------- | -------------------------------------------------------- |
| `STUDENT` | Student profile | Can create bookings, view available tutors               |
| `TUTOR`   | Tutor profile   | Can create subjects, availability slots, assign subjects |
| `ADMIN`   | Administrator   | Full access to all endpoints                             |

---

## Rate Limiting

Currently, no rate limiting is implemented. This may be added in future versions.

---

## Environment Variables

```env
APP_URL=http://localhost:3000
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/skillbridge
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

---

## Support

For API issues or questions, please create an issue in the repository.

---

**Last Updated:** January 30, 2026  
**API Version:** 1.0.0
