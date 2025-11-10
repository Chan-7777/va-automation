# Setup Instructions

## Installation Steps

### 1. Backend Setup

```powershell
# Install backend dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env with your API keys (optional for demo)

# Initialize database
npm run db:migrate
npm run db:seed
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
cd ..
```

### 3. Start Development Servers

Open **TWO** terminal windows:

**Terminal 1 - Backend:**
```powershell
npm run dev:server
```

**Terminal 2 - Frontend:**
```powershell
npm run dev:frontend
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api/status

## Quick Test

After starting both servers, visit http://localhost:5173 to see:

- Dashboard with stats
- Prospects table
- Clients table  
- Tasks management
- Team performance

## Features Implemented

✅ Complete database layer (5 models)
✅ REST API with all CRUD endpoints
✅ 4 core automation tools:
  - Client Acquisition
  - Service Delivery
  - Client Management
  - Team Management
✅ React frontend with 5 pages
✅ Automated cron jobs (hourly, daily)
✅ Sample data seeding

## Next Steps (Optional)

1. **Add Real API Integrations**
   - Replace stubs in `mcp-server/tools/*.js`
   - Add LinkedIn, Facebook, Stripe APIs

2. **Add Authentication**
   - JWT tokens
   - User login/signup
   - Protected routes

3. **Deploy to Production**
   - Use PostgreSQL instead of SQLite
   - Deploy backend to Heroku/Railway
   - Deploy frontend to Vercel/Netlify

4. **Add Monitoring**
   - Sentry for error tracking
   - Analytics dashboard
   - Email notifications

## Troubleshooting

### Database Issues
```powershell
# Reset database
rm data\database.sqlite
npm run db:migrate
npm run db:seed
```

### Port Already in Use
```powershell
# Change PORT in .env file
PORT=3001
```

### Frontend Not Connecting to Backend
Check that backend is running on http://localhost:3000
Frontend proxy is configured in `frontend/vite.config.js`
## Development Tips

- Backend hot-reloads with nodemon
- Frontend hot-reloads with Vite
- Check logs in terminal for errors
- Use API testing tools (Postman/Insomnia) for backend testing
- All automation runs via MCP cron jobs