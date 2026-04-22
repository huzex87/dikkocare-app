import { useEffect, useState } from 'react';
import { UserContext } from '../App';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Users, ShieldAlert, Map } from 'lucide-react';

export function ZoneDashboard({ user }: { user: UserContext }) {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/metrics?role=${user.role}&zone_id=${user.zone_id}`)
      .then(res => res.json())
      .then(data => setMetrics(data));
  }, [user]);

  if (!metrics) return <div className="flex items-center justify-center h-full">Loading analytics...</div>;

  const lgaData = [
    { name: 'Funtua', screening: 1200, highRisk: 150 },
    { name: 'Malumfashi', screening: 900, highRisk: 110 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Zone Screened" value={metrics.totalPatients.toLocaleString()} icon={<Users size={24} />} color="bg-blue-500" />
        <MetricCard title="Zone High Risk" value={metrics.highRiskPatients.toLocaleString()} icon={<ShieldAlert size={24} />} color="bg-red-500" />
        <MetricCard title="Total Facilities" value="6" icon={<Map size={24} />} color="bg-indigo-500" />
        <MetricCard title="Follow-up Compliance" value="72%" icon={<Activity size={24} />} color="bg-emerald-500" />
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Screening Coverage by LGA</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={lgaData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="screening" name="Total Screened" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="highRisk" name="High Risk" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
