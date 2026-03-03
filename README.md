# Quick Start Guide

## Prerequisites
- Node.js 14+
- Docker & Docker Compose

## One-time Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up Environment Variables
Create a `.env` file in the root directory with the following variables:
```
DB_HOST=localhost
DB_PORT=5433
DB_USER=user
DB_PASSWORD=password
DB_NAME=contacts_db
JWT_SECRET=your_secret_key_here
```

### 3. Start the Database
```bash
docker-compose up -d
```

### 4. Run Migrations
```bash
npm run migrate
```

### 5. Start the Application
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 2. Start PostgreSQL Database
```bash
docker-compose up -d
```

Verify it's running:
```bash
docker-compose ps
```

### 3. Run Database Migration
```bash
npm run migrate
```

You should see: `Database connection successful` and `Database migration successful`

## Running the Application

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Server will run on `http://localhost:3000`

## Testing the API

### Create a Contact
```bash
curl -X POST http://localhost:3000/api/contacts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }'
```

### Get All Contacts
```bash
curl http://localhost:3000/api/contacts \
  -H "Authorization: Bearer {token}"
```

### Get Single Contact (replace ID with real ID)
```bash
curl http://localhost:3000/api/contacts/{id} \
  -H "Authorization: Bearer {token}"
```

### Update Contact (PUT)
```bash
curl -X PUT http://localhost:3000/api/contacts/{id} \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+0987654321"
  }'
```

### Update Favorite Status (PATCH) ⭐
```bash
curl -X PATCH http://localhost:3000/api/contacts/{id}/favorite \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{"favorite": true}'
```

### Delete Contact
```bash
curl -X DELETE http://localhost:3000/api/contacts/{id} \
  -H "Authorization: Bearer {token}"
```

## Stopping PostgreSQL
```bash
docker-compose down
```

## Environment Variables

Edit `.env` file to change:
- `DB_USER` - PostgreSQL username (default: user)
- `DB_PASSWORD` - PostgreSQL password (default: password)
- `DB_NAME` - Database name (default: contacts_db)
- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 5433)

## Troubleshooting

**Port 3000 in use?** - Change port in app.js (last line)

**Database connection error?** - Check if Docker container is running:
```bash
docker-compose logs postgres
```

**Migration failed?** - Ensure PostgreSQL container has started:
```bash
docker-compose up -d
sleep 3
npm run migrate
```

## Authentication & Authorization API

### Registration
**POST** `/api/auth/register`

Register a new user account.

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Response (201 Created):**
```json
{
  "user": {
    "email": "user@example.com",
    "subscription": "starter"
  }
}
```

**Error - Email in use (409 Conflict):**
```json
{
  "message": "Email in use"
}
```

**Error - Validation Failed (400 Bad Request):**
```json
{
  "message": "\"email\" must be a valid email"
}
```

### Login
**POST** `/api/auth/login`

Authenticate and get a JWT token.

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "email": "user@example.com",
    "subscription": "starter"
  }
}
```

**Error - Invalid Credentials (401 Unauthorized):**
```json
{
  "message": "Email or password is wrong"
}
```

### Get Current User
**GET** `/api/auth/current`

Get the profile of the authenticated user.

**Headers:**
```
Authorization: Bearer {token}
```

```bash
curl -X GET http://localhost:3000/api/auth/current \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Response (200 OK):**
```json
{
  "email": "user@example.com",
  "subscription": "starter"
}
```

**Error - Not Authorized (401 Unauthorized):**
```json
{
  "message": "Not authorized"
}
```

### Update Subscription
**PATCH** `/api/auth/subscription`

Update user subscription level.

**Valid values:** `starter`, `pro`, `business`

```bash
curl -X PATCH http://localhost:3000/api/auth/subscription \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"subscription": "pro"}'
```

**Response (200 OK):**
```json
{
  "email": "user@example.com",
  "subscription": "pro"
}
```

### Logout
**POST** `/api/auth/logout`

Invalidate the current user's token.

**Headers:**
```
Authorization: Bearer {token}
```

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer {token}"
```

**Response (204 No Content)** - No body returned

**Error - Not Authorized (401 Unauthorized):**
```json
{
  "message": "Not authorized"
}
```

## Contacts API

All contact endpoints require authentication. Pass the token in the `Authorization` header:
```
Authorization: Bearer {token}
```

### Get All Contacts
**GET** `/api/contacts`

Get all contacts for the authenticated user with optional filtering and pagination.

**Query Parameters:**
- `page` (optional, default: 1) - Page number for pagination
- `limit` (optional, default: 20) - Number of items per page
- `favorite` (optional) - Filter by favorite status: `true` or `false`

```bash
# Get first page
curl http://localhost:3000/api/contacts?page=1&limit=10 \
  -H "Authorization: Bearer {token}"

# Get favorite contacts
curl http://localhost:3000/api/contacts?favorite=true \
  -H "Authorization: Bearer {token}"
```

**Response (200 OK):**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-1234",
    "favorite": false,
    "owner": 1,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

### Get Single Contact
**GET** `/api/contacts/{id}`

Get a specific contact by ID.

```bash
curl http://localhost:3000/api/contacts/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer {token}"
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-1234",
  "favorite": false,
  "owner": 1,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Error - Not Found (404):**
```json
{
  "message": "Not found"
}
```

### Create Contact
**POST** `/api/contacts`

Create a new contact for the authenticated user.

```bash
curl -X POST http://localhost:3000/api/contacts \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "555-5678",
    "favorite": true
  }'
```

**Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "555-5678",
  "favorite": true,
  "owner": 1,
  "createdAt": "2024-01-15T11:00:00.000Z",
  "updatedAt": "2024-01-15T11:00:00.000Z"
}
```

### Update Contact
**PUT** `/api/contacts/{id}`

Update all fields of a contact.

```bash
curl -X PUT http://localhost:3000/api/contacts/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Updated",
    "email": "john.updated@example.com",
    "phone": "555-9999"
  }'
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Updated",
  "email": "john.updated@example.com",
  "phone": "555-9999",
  "favorite": false,
  "owner": 1,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T12:00:00.000Z"
}
```

### Update Contact Favorite Status
**PATCH** `/api/contacts/{contactId}/favorite`

Toggle the favorite status of a contact.

```bash
curl -X PATCH http://localhost:3000/api/contacts/550e8400-e29b-41d4-a716-446655440000/favorite \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"favorite": true}'
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-1234",
  "favorite": true,
  "owner": 1,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T12:05:00.000Z"
}
```

### Delete Contact
**DELETE** `/api/contacts/{id}`

Delete a contact permanently.

```bash
curl -X DELETE http://localhost:3000/api/contacts/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer {token}"
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "555-1234",
  "favorite": false,
  "owner": 1,
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

**Error - Not Found (404):**
```json
{
  "message": "Not found"
}
```

## Database Models

### User Model
```
{
  id: INTEGER (Primary Key, Auto-increment)
  email: STRING (Unique, Required)
  password: STRING (Required, Hashed with bcryptjs)
  subscription: ENUM ('starter', 'pro', 'business') - Default: 'starter'
  token: STRING (JWT token, nullable)
  createdAt: TIMESTAMP
  updatedAt: TIMESTAMP
}
```

### Contact Model
```
{
  id: UUID (Primary Key, Auto-generated)
  name: STRING (Required)
  email: STRING (Required)
  phone: STRING (Required)
  favorite: BOOLEAN - Default: false
  owner: INTEGER (Foreign Key to User)
  createdAt: TIMESTAMP
  updatedAt: TIMESTAMP
}
```

## Features Implemented

✅ **User Registration** - Register new users with email validation  
✅ **User Login** - Authenticate users and issue JWT tokens  
✅ **User Authentication** - Token-based authentication middleware  
✅ **User Logout** - Invalidate tokens by removing from database  
✅ **Current User** - Get authenticated user's profile  
✅ **Subscription Management** - Update user subscription tiers  
✅ **User-specific Contacts** - Each user sees only their own contacts  
✅ **Contact CRUD** - Create, read, update, delete operations  
✅ **Favorite Contacts** - Filter contacts by favorite status  
✅ **Pagination** - Paginate contact results with page and limit  
✅ **Password Hashing** - Secure password storage using bcryptjs  
✅ **Input Validation** - Joi schema validation for all endpoints  
✅ **Error Handling** - Comprehensive error responses with proper status codes  

## Error Responses

All error responses follow this format:
```json
{
  "message": "Error description"
}
```

**Common HTTP Status Codes:**
- `200 OK` - Successful request
- `201 Created` - Resource created successfully
- `204 No Content` - Successful request with no response body
- `400 Bad Request` - Validation error or malformed request
- `401 Unauthorized` - Missing or invalid token
- `404 Not Found` - Resource not found
- `409 Conflict` - Email already in use
- `500 Internal Server Error` - Server error
