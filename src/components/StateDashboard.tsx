import { useEffect, useState } from 'react';
import { UserContext } from '../App';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Activity, Users, ShieldAlert, HeartPulse } from 'lucide-react';

export function StateDashboard({ user }: { user: UserContext }) {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/metrics?role=${user.role}`)
      .then(res => res.json())
      .then(data => setMetrics(data));
  }, [user]);

  if (!metrics) return <div className="flex items-center justify-center h-full">Loading analytics...</div>;

  const chartData = metrics.zoneBreakdown.map((z: any) => ({
    name: z.name,
    patients: z.patient_count,
  }));

  const trendData = [
    { month: 'Jan', screening: 4000, linkage: 2400 },
    { month: 'Feb', screening: 3000, linkage: 1398 },
    { month: 'Mar', screening: 2000, linkage: 9800 },
    { month: 'Apr', screening: 2780, linkage: 3908 },
    { month: 'May', screening: 1890, linkage: 4800 },
    { month: 'Jun', screening: 2390, linkage: 3800 },
    { month: 'Jul', screening: 3490, linkage: 4300 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Screened" value={metrics.totalPatients.toLocaleString()} icon={<Users size={24} />} color="bg-blue-500" />
        <MetricCard title="High Risk Detected" value={metrics.highRiskPatients.toLocaleString()} icon={<ShieldAlert size={24} />} color="bg-red-500" />
        <MetricCard title="Linkage to Care" value="78%" icon={<Activity size={24} />} color="bg-emerald-500" />
        <MetricCard title="KATSCHMA Enrollment" value="62%" icon={<HeartPulse size={24} />} color="bg-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Zone Comparison (Screening Volume)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="patients" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Program Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="screening" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="linkage" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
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
