import { useState, useEffect } from 'react';
import { api } from '../api';
import { API_ENDPOINTS } from '../config';

export default function Prospects() {
  const [prospects, setProspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enriching, setEnriching] = useState({});

  useEffect(() => {
    api.getProspects()
      .then(setProspects)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const enrichProfile = async (prospectId) => {
    setEnriching(prev => ({ ...prev, [prospectId]: true }));

    try {
      const response = await fetch(API_ENDPOINTS.prospectEnrich(prospectId), {
        method: 'POST'
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to enrich profile');
      }

      const data = await response.json();

      // Update prospects list with enriched data
      setProspects(prev => prev.map(p =>
        p.id === prospectId ? { ...p, linkedinData: data.prospect.linkedinData, enrichedAt: new Date() } : p
      ));

      alert('Profile enriched successfully!');
    } catch (error) {
      alert(error.message);
    } finally {
      setEnriching(prev => ({ ...prev, [prospectId]: false }));
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'bg-blue-100 text-blue-700',
      contacted: 'bg-yellow-100 text-yellow-700',
      hot: 'bg-orange-100 text-orange-700',
      qualified: 'bg-green-100 text-green-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Prospects</h1>
          <p className="text-gray-600 mt-1">{prospects.length} total prospects</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium">
          + Add Prospect
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Source</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {prospects.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{p.name}</div>
                  {p.company && <div className="text-xs text-gray-500">{p.company}</div>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{p.title || '-'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{p.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{p.location}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm capitalize bg-gray-100 px-2 py-1 rounded text-gray-700">
                    {p.source}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(p.status)}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {p.linkedinUrl ? (
                    <div className="flex items-center gap-2">
                      {p.enrichedAt ? (
                        <span className="text-green-600 text-xs flex items-center gap-1">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          Enriched
                        </span>
                      ) : (
                        <button
                          onClick={() => enrichProfile(p.id)}
                          disabled={enriching[p.id]}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-1"
                        >
                          {enriching[p.id] ? (
                            <>
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                              Enriching...
                            </>
                          ) : (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                              Enrich
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-xs">No LinkedIn</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
