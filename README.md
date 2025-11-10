# VA Agency Automation System

Automated Virtual Assistant agency for US real estate wholesalers, operated from India.

## Features

- **Client Acquisition**: Automated prospect finding via LinkedIn, Facebook, Upwork
- **Service Delivery**: Property research, skip tracing, deal analysis, CRM management
- **Client Management**: Onboarding, daily reports, billing, invoicing
- **Team Management**: Task assignment, quality monitoring, payroll

## Tech Stack

- **Backend**: Node.js, Express, Sequelize (SQLite/PostgreSQL)
- **Frontend**: React, Vite, TailwindCSS, React Router
- **Automation**: Cron jobs, MCP tools
- **APIs**: Multiple integrations (LinkedIn, Facebook, SendGrid, Stripe, etc.)

## Quick Start

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit .env with your API keys
```

### 3. Initialize Database

```bash
npm run db:migrate
npm run db:seed
```

### 4. Start Development

**Terminal 1 - Backend:**
```bash
npm run dev:server
```

**Terminal 2 - Frontend:**
```bash
npm run dev:frontend
```

**Access the app:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Project Structure

```
/
├── mcp-server/              # Backend MCP server
│   ├── index.js             # Main server
│   ├── tools/               # Automation tools
│   │   ├── client-acquisition.js
│   │   ├── service-delivery.js
│   │   ├── client-management.js
│   │   └── team-management.js
│   └── db/                  # Database
│       ├── models/          # Sequelize models
│       ├── migrate.js
│       └── seed.js
└── frontend/                # React frontend
    └── src/
        ├── components/      # UI components
        ├── App.jsx
        └── api.js
```

## API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

### Prospects
- `GET /api/prospects` - List all prospects
- `POST /api/prospects` - Create prospect
- `POST /api/prospects/find` - Find new prospects

### Clients
- `GET /api/clients` - List all clients
- `POST /api/clients` - Create client
- `GET /api/clients/:id/report` - Generate daily report

### Tasks
- `GET /api/tasks` - List all tasks
- `POST /api/tasks` - Create task
- `POST /api/tasks/:id/execute` - Execute task

### Team
- `GET /api/team/quality` - Get team performance
- `GET /api/team/assignments` - Auto-assign tasks

## Automation

The system runs automated processes:

- **Hourly**: Find new prospects via LinkedIn/Facebook
- **Daily 9 AM**: Assign tasks to team members
- **Daily**: Generate client reports

## Configuration

Edit `.env` file:

```env
PORT=3000
DATABASE_URL=sqlite:./data/database.sqlite

# API Keys
PROPSTREAM_API_KEY=your_key
SENDGRID_API_KEY=your_key
STRIPE_API_KEY=your_key
# ... add more as needed
```

## Database Models

- **Prospects**: Lead tracking
- **Clients**: Customer management
- **Tasks**: Work assignment
- **Invoices**: Billing
- **Outreach**: Communication tracking

## Development

```bash
# Backend only
npm run dev:server

# Frontend only (in another terminal)
npm run dev:frontend

# Database operations
npm run db:migrate    # Create tables
npm run db:seed       # Add sample data
```

## Production Build

```bash
cd frontend && npm run build
npm start
```

## Next Steps

1. **Add API Integrations**: Replace stub functions with real API calls
2. **Add Authentication**: Implement user login/signup
3. **Deploy**: Set up on AWS/Digital Ocean/Heroku
4. **Monitor**: Add logging and error tracking (Sentry)

## Support

For questions or issues, open a GitHub issue or contact the development team.

## License

Proprietary - All rights reserved
