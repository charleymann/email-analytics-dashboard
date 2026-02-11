# Kraken Data - Quick Setup Guide

This guide will help you get Kraken Data up and running in minutes.

## Quick Start (Development)

### 1. Prerequisites Check
```bash
node --version  # Should be 18+
npm --version
psql --version  # PostgreSQL 12+
```

### 2. Database Setup
```bash
# Create PostgreSQL database
createdb kraken_data

# Or using psql
psql -U postgres
CREATE DATABASE kraken_data;
\q
```

### 3. Environment Configuration

Create `/backend/.env`:
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/kraken_data
JWT_SECRET=my-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

Create `/frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install and Run
```bash
# Install all dependencies
npm run install:all

# Start both backend and frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### 5. Create First Admin User

Using curl:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!",
    "firstName": "Admin",
    "lastName": "User",
    "role": "admin"
  }'
```

Or using your browser console:
```javascript
fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@example.com',
    password: 'Admin123!',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  })
}).then(r => r.json()).then(console.log)
```

### 6. Login and Configure

1. Go to http://localhost:3000
2. Login with your admin credentials
3. Navigate to "Integrations"
4. Add your email service provider credentials

## Email Provider Setup

### MailChimp
1. Go to https://admin.mailchimp.com/account/api/
2. Create a new API key
3. Note your server prefix (e.g., us1, us2) from the API key
4. Add to Kraken Data Integrations page

### ActiveCampaign
1. Go to Settings → Developer in your ActiveCampaign account
2. Copy your API URL (e.g., https://youraccountname.api-us1.com)
3. Copy your API Key
4. Add to Kraken Data Integrations page

## Quick Deploy to Render

### Option 1: Blueprint (Recommended)
1. Push code to GitHub
2. Go to https://dashboard.render.com
3. Click "New Blueprint Instance"
4. Connect repository
5. Set environment variables
6. Deploy!

### Option 2: Manual Setup
1. Create PostgreSQL database on Render
2. Create Web Service for backend
3. Create Static Site for frontend
4. Configure environment variables
5. Deploy!

## Environment Variables Reference

### Backend (.env)
| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| NODE_ENV | Yes | Environment | development, production |
| PORT | Yes | Server port | 5000 |
| DATABASE_URL | Yes | PostgreSQL connection | postgresql://... |
| JWT_SECRET | Yes | JWT secret key | random-secret-string |
| JWT_EXPIRES_IN | No | Token expiry | 7d |
| CORS_ORIGIN | Yes | Frontend URL | http://localhost:3000 |
| MAILCHIMP_API_KEY | No | MailChimp API key | ... |
| MAILCHIMP_SERVER_PREFIX | No | MailChimp server | us1 |
| ACTIVECAMPAIGN_API_URL | No | ActiveCampaign URL | https://... |
| ACTIVECAMPAIGN_API_KEY | No | ActiveCampaign key | ... |

### Frontend (.env)
| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| VITE_API_URL | Yes | Backend API URL | http://localhost:5000/api |

## Common Issues

### Port Already in Use
```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use different port in .env
PORT=5001
```

### Database Connection Failed
```bash
# Check PostgreSQL is running
pg_isready

# Test connection
psql postgresql://username:password@localhost:5432/kraken_data
```

### Module Not Found
```bash
# Clean install
rm -rf node_modules package-lock.json
rm -rf backend/node_modules backend/package-lock.json
rm -rf frontend/node_modules frontend/package-lock.json
npm run install:all
```

### CORS Errors
- Ensure CORS_ORIGIN in backend .env matches frontend URL
- Check that both servers are running
- Clear browser cache

## Testing the Setup

### 1. Test Backend
```bash
curl http://localhost:5000/health
# Should return: {"status":"ok","timestamp":"..."}
```

### 2. Test Database
```bash
psql -U postgres kraken_data -c "SELECT * FROM users;"
```

### 3. Test Frontend
Open http://localhost:3000 in browser - should see login page

### 4. Test Integration
1. Add integration in UI
2. Click "Test" button
3. Should see success message

## Next Steps

1. ✅ Create admin user
2. ✅ Login to application
3. ✅ Add email provider integrations
4. ✅ Sync campaigns
5. ✅ Explore dashboard
6. ✅ Create analyst users
7. ✅ Start analyzing!

## Need Help?

- Check the main README.md for detailed documentation
- Review troubleshooting section
- Check browser console for errors
- Check backend logs for API errors
- Open an issue on GitHub

---

Happy analyzing! 🐙
