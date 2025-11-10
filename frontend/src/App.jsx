import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Prospects from './components/Prospects';
import Clients from './components/Clients';
import Tasks from './components/Tasks';
import Team from './components/Team';
import Automation from './components/Automation';

function Sidebar() {
  const location = useLocation();
  const links = [
    { to: '/', label: 'Dashboard', icon: '📊' },
    { to: '/automation', label: 'Automation', icon: '⚡' },
    { to: '/prospects', label: 'Prospects', icon: '👥' },
    { to: '/clients', label: 'Clients', icon: '🤝' },
    { to: '/tasks', label: 'Tasks', icon: '✅' },
    { to: '/team', label: 'Team', icon: '🤖' },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen p-4 flex flex-col">
      <div className="mb-8 px-2">
        <h1 className="text-2xl font-bold text-blue-600">VA Agency</h1>
        <p className="text-xs text-gray-500 mt-1">AI-Powered Automation</p>
      </div>

      <nav className="flex-1">
        {links.map((link) => {
          const isActive = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              <span className="text-sm">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-gray-200">
        <div className="bg-green-50 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-xs font-medium text-green-700">AI Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/automation" element={<Automation />} />
            <Route path="/prospects" element={<Prospects />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/team" element={<Team />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
