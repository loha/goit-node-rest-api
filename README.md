# Quick Start Guide

## Prerequisites
- Node.js 14+
- Docker & Docker Compose

## One-time Setup

### 1. Install Dependencies
```bash
npm install
```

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
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }'
```

### Get All Contacts
```bash
curl http://localhost:3000/api/contacts
```

### Get Single Contact (replace ID with real ID)
```bash
curl http://localhost:3000/api/contacts/{id}
```

### Update Contact (PUT)
```bash
curl -X PUT http://localhost:3000/api/contacts/{id} \
  -H "Content-Type: application/json" \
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
  -d '{"favorite": true}'
```

### Delete Contact
```bash
curl -X DELETE http://localhost:3000/api/contacts/{id}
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

## Contact Fields

```json
{
  "id": "UUID",
  "name": "string (required)",
  "email": "email (required)",
  "phone": "string (required)",
  "favorite": "boolean (default: false)",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```
