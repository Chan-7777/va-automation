import { useState, useEffect } from 'react';
import { api } from '../api';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getClients()
      .then(setClients)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
        <p className="text-gray-600 mt-1">{clients.length} active clients</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map((client) => (
          <div key={client.id} className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{client.name}</h3>
                <p className="text-sm text-gray-600">{client.email}</p>
              </div>
              <span className="text-2xl">🤝</span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Package:</span>
                <span className="font-medium text-gray-900 capitalize">{client.plan || 'Basic'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">MRR:</span>
                <span className="font-semibold text-green-600">${client.mrr || 0}</span>
              </div>
            </div>

            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
              client.status === 'active' ? 'bg-green-100 text-green-700' :
              client.status === 'trial' ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {client.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
