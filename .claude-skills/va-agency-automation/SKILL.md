---
name: va-agency-automation-builder
description: Build Indian VA agency automation systems rapidly with minimal tokens. Specializes in MCP servers, Node.js backends, and React frontends for real estate wholesale VA services.
---

# VA Agency Automation Builder

Rapid-build system for automated VA agencies. Focus: speed, simplicity, working code.

## Current Setup Status ✓

**COMPLETED:**
- ✓ Backend with Claude AI integration
- ✓ Frontend dashboard
- ✓ Database with ReviewQueue model
- ✓ .env configured for AI automation
- ✓ Email webhook endpoint
- ✓ Full AI conversation handling
- ✓ Automated service delivery (API-only)
- ✓ 3 Claude skills created

**PENDING:** Add real API keys (see DEPLOYMENT.md)

**To Run:**
```bash
# Backend: node mcp-server/index.js
# Frontend: cd frontend && npm run dev
# Visit: http://localhost:5173
```

## Core Stack
- **Backend**: Node.js + Express + MCP tools
- **Automation**: Cron jobs (node-cron)
- **DB**: SQLite (dev) / PostgreSQL (prod)
- **Frontend**: React + Vite + TailwindCSS
- **APIs**: REST endpoints

## Token-Efficient Patterns

### 1. Code Structure (No Comments)
```js
const express = require('express');
const app = express();
app.use(express.json());
app.get('/api/status', (req, res) => res.json({ status: 'ok' }));
app.listen(3000);
```

### 2. Error Handling (Minimal)
```js
const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));
```

### 3. Database Models (Sequelize Pattern)
```js
const { DataTypes } = require('sequelize');
module.exports = (sequelize) => sequelize.define('Client', {
  name: DataTypes.STRING,
  email: { type: DataTypes.STRING, unique: true },
  status: { type: DataTypes.ENUM('trial', 'active', 'paused'), defaultValue: 'trial' }
});
```

### 4. MCP Tool Pattern
```js
class Tool {
  constructor(name, desc) {
    this.name = name;
    this.description = desc;
  }
  async execute(params) { /* impl */ }
}
```

## Project Structure (Build This)
```
/
├── mcp-server/
│   ├── index.js              # Main MCP server
│   ├── tools/                # Tool modules
│   │   ├── client-acquisition.js
│   │   ├── service-delivery.js
│   │   ├── client-management.js
│   │   └── team-management.js
│   ├── db/
│   │   ├── models/          # Sequelize models
│   │   └── index.js         # DB init
│   └── utils/
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main app
│   │   ├── components/      # UI components
│   │   └── api.js           # API client
│   ├── index.html
│   └── vite.config.js
├── n8n-workflows/           # JSON workflow files
├── .env.example
├── package.json
└── README.md
```

## Implementation Order
1. **Setup** - package.json, .env, basic server
2. **Database** - Models: Prospects, Clients, Tasks, Invoices
3. **MCP Tools** - 4 core tools (stub first, implement later)
4. **API Routes** - CRUD for each model
5. **Frontend** - Dashboard (table views, simple forms)
6. **Cron Jobs** - Schedule automation tasks

## Simple UI/UX Guidelines
- **Layout**: Sidebar + main content area
- **Colors**: Blue (#3B82F6), Green (#10B981), Gray (#6B7280)
- **Components**: 
  - DataTable (sortable, filterable)
  - SimpleForm (controlled inputs)
  - StatusBadge (colored pills)
  - ActionButton (primary/secondary)
- **No complex animations** - fade/slide only
- **Mobile**: Stack sidebar, hamburger menu

## Quick React Dashboard Template
```jsx
function Dashboard() {
  const [data, setData] = useState([]);
  useEffect(() => { fetch('/api/clients').then(r=>r.json()).then(setData); }, []);
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-6">
        <h1 className="text-2xl mb-4">Clients</h1>
        <table className="w-full">
          <thead><tr><th>Name</th><th>Email</th><th>Status</th></tr></thead>
          <tbody>{data.map(c => <tr key={c.id}><td>{c.name}</td><td>{c.email}</td><td>{c.status}</td></tr>)}</tbody>
        </table>
      </main>
    </div>
  );
}
```

## Development Commands (Add to package.json)
```json
{
  "scripts": {
    "dev:server": "nodemon mcp-server/index.js",
    "dev:frontend": "cd frontend && vite",
    "db:migrate": "node mcp-server/db/migrate.js",
    "build": "cd frontend && vite build",
    "start": "node mcp-server/index.js"
  }
}
```

## Critical Dependencies
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "sequelize": "^6.35.0",
    "sqlite3": "^5.1.6",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

## API Integration Stubs
```js
class APIClient {
  static async linkedin(query) { return { results: [] }; }
  static async facebook(query) { return { results: [] }; }
  static async sendEmail(to, subject, body) { return { sent: true }; }
}
```

## Database Tables (Minimal Schema)
- **prospects**: id, name, email, source, status, created_at
- **clients**: id, name, email, plan, mrr, status, onboarded_at
- **tasks**: id, client_id, title, assignee, status, due_date
- **invoices**: id, client_id, amount, status, due_date

## Build Strategy
1. Create working skeleton in 30 min
2. Add features incrementally
3. Test each component immediately
4. Deploy early, iterate fast
5. Use stubs for external APIs initially
6. Replace stubs with real implementations gradually

## Token Minimization Rules
- No comments unless critical
- No verbose logging
- Compact variable names (but readable)
- Single-line where possible
- Reuse patterns aggressively
- Bundle related changes
- Skip unnecessary explanations
