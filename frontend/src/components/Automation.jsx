import { useState, useEffect } from 'react';
import { api } from '../api';
import { API_ENDPOINTS } from '../config';

export default function Automation() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [targetCity, setTargetCity] = useState('Chicago');
  const [emailLimit, setEmailLimit] = useState(20);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.automationStats);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const runDailyOutreach = async () => {
    setLoading(true);
    setMessage('Finding prospects and sending emails...');
    try {
      const response = await fetch(API_ENDPOINTS.dailyOutreach, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetCity, limit: emailLimit })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        setMessage(`✗ Error: ${data.error}`);
      } else {
        setMessage(`✓ Success! Found ${data.found} prospects, sent ${data.sent} emails${data.failed > 0 ? `, ${data.failed} failed` : ''}`);
      }

      await loadStats();
    } catch (error) {
      setMessage(`✗ Error: ${error.message}`);
    }
    setLoading(false);
  };

  const runFollowUps = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(API_ENDPOINTS.followUps, {
        method: 'POST'
      });
      const data = await response.json();
      setMessage(`✓ Sent ${data.sent} follow-up emails`);
      await loadStats();
    } catch (error) {
      setMessage(`✗ Error: ${error.message}`);
    }
    setLoading(false);
  };

  const handleCSVUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    setMessage('Uploading and importing prospects...');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(API_ENDPOINTS.prospectsImportCSV, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setMessage(`✓ Success! Imported ${data.imported} prospects (${data.skipped} duplicates skipped)`);
      } else {
        setMessage(`✗ Error: ${data.error}`);
      }

      await loadStats();
      event.target.value = ''; // Reset file input
    } catch (error) {
      setMessage(`✗ Error: ${error.message}`);
    }
    setUploading(false);
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Automation Control</h1>
        <p className="text-gray-600 mt-1">Manage automated prospecting and outreach</p>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <StatCard
            title="Total Prospects"
            value={stats.totalProspects}
            icon="👥"
            color="blue"
          />
          <StatCard
            title="New Today"
            value={stats.newToday}
            icon="✨"
            color="green"
          />
          <StatCard
            title="Contacted"
            value={stats.contacted}
            icon="📧"
            color="purple"
          />
          <StatCard
            title="Hot Leads"
            value={stats.hot}
            icon="🔥"
            color="orange"
          />
          <StatCard
            title="Emails Today"
            value={stats.emailsSentToday}
            icon="📤"
            color="blue"
          />
        </div>
      )}

      {/* CSV Import */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-200 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <span>📊</span>
              Import Prospects from Apollo.io
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Upload CSV file from Apollo.io to import real estate investor prospects
            </p>
            <ul className="text-xs text-gray-600 space-y-1 mb-4">
              <li>✓ Supports Apollo.io CSV format</li>
              <li>✓ Automatically skips duplicates</li>
              <li>✓ Max file size: 5MB</li>
            </ul>
          </div>
          <div className="ml-4">
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                disabled={uploading}
                className="hidden"
              />
              <div className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed">
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Importing...
                  </>
                ) : (
                  <>
                    <span>📁</span>
                    Upload CSV
                  </>
                )}
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Manual Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Daily Outreach */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Outreach</h3>
          <p className="text-sm text-gray-600 mb-4">
            Finds new prospects on LinkedIn and sends outreach emails
          </p>

          <div className="space-y-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target City
              </label>
              <input
                type="text"
                value={targetCity}
                onChange={(e) => setTargetCity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Chicago, New York"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Limit (max 100/day)
              </label>
              <input
                type="number"
                value={emailLimit}
                onChange={(e) => setEmailLimit(Math.min(100, parseInt(e.target.value) || 20))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="1"
                max="100"
              />
            </div>
          </div>

          <button
            onClick={runDailyOutreach}
            disabled={loading}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Running...' : 'Run Daily Outreach Now'}
          </button>
        </div>

        {/* Follow-ups */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Follow-ups</h3>
          <p className="text-sm text-gray-600 mb-4">
            Automatically follow up with prospects who haven't responded in 3+ days
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Prospects ready for follow-up:</span>
              <span className="text-lg font-semibold text-gray-900">
                {stats?.contacted || 0}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Maximum 10 follow-ups per run to avoid spam
            </p>
          </div>

          <button
            onClick={runFollowUps}
            disabled={loading}
            className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Sending...' : 'Send Follow-ups Now'}
          </button>
        </div>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 rounded-lg mb-6 ${
          message.startsWith('✓') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message}
        </div>
      )}

      {/* Automation Schedule */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span>⏰</span>
          Automated Schedule
        </h3>
        <div className="space-y-3">
          <ScheduleItem time="6:00 AM" task="Service Delivery" description="Deliver daily reports to existing clients" />
          <ScheduleItem time="9:00 AM" task="Daily Outreach" description="Find 20 new prospects and send emails" />
          <ScheduleItem time="2:00 PM" task="Follow-ups" description="Follow up with prospects from 3+ days ago" />
        </div>
        <p className="text-xs text-gray-600 mt-4">
          All tasks run automatically in your local timezone (Asia/Kolkata). Manual runs above won't affect the schedule.
        </p>
      </div>

      {/* Pro Tips */}
      <div className="mt-6 bg-yellow-50 rounded-lg p-6 border border-yellow-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <span>💡</span>
          Pro Tips
        </h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-0.5">✓</span>
            <span>Start with 20 emails/day for first week to avoid spam flags</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-0.5">✓</span>
            <span>Increase to 50/day in week 2 once Gmail/Resend sees you're legitimate</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-0.5">✓</span>
            <span>Check your email regularly to respond to prospects within 1 hour</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600 mt-0.5">✓</span>
            <span>Monitor stats daily - aim for 5-15% response rate</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color = 'blue' }) {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500'
  };

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-600">{title}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function ScheduleItem({ time, task, description }) {
  return (
    <div className="flex items-start gap-3 bg-white p-3 rounded-lg">
      <div className="flex-shrink-0 w-20 text-sm font-medium text-blue-600">
        {time}
      </div>
      <div className="flex-1">
        <p className="font-medium text-gray-900 text-sm">{task}</p>
        <p className="text-xs text-gray-600">{description}</p>
      </div>
    </div>
  );
}
