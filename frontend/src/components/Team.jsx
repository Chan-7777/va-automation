export default function Team() {
  const aiFeatures = [
    { name: 'Claude AI', role: 'Email Automation & Analysis', status: 'active', icon: '🤖' },
    { name: 'PropStream API', role: 'Property Research', status: 'ready', icon: '🏠' },
    { name: 'Skip Trace', role: 'Contact Discovery', status: 'ready', icon: '🔍' },
    { name: 'Resend', role: 'Email Delivery', status: 'active', icon: '📧' },
    { name: 'PayPal', role: 'Payment Processing', status: 'active', icon: '💳' },
  ];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">AI Team</h1>
        <p className="text-gray-600 mt-1">Fully automated workforce - no human VAs needed</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {aiFeatures.map((feature) => (
          <div key={feature.name} className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="text-4xl mb-4">{feature.icon}</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.name}</h3>
            <p className="text-sm text-gray-600 mb-4">{feature.role}</p>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
              feature.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
            }`}>
              {feature.status}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">How It Works</h2>
        <div className="space-y-3">
          <Step number="1" text="Claude AI analyzes prospect emails and generates personalized responses" />
          <Step number="2" text="APIs automatically gather property data and owner contacts" />
          <Step number="3" text="Claude AI performs deal analysis and creates reports" />
          <Step number="4" text="Resend delivers reports to clients automatically" />
          <Step number="5" text="PayPal processes payments - you collect revenue" />
        </div>
      </div>
    </div>
  );
}

function Step({ number, text }) {
  return (
    <div className="flex items-start gap-3 bg-white p-4 rounded-lg">
      <div className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
        {number}
      </div>
      <p className="text-sm text-gray-700">{text}</p>
    </div>
  );
}
