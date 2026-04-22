import { useEffect, useState } from 'react';
import { UserContext } from '../App';
import { Activity, Users, ShieldAlert, Calendar } from 'lucide-react';

export function FacilityDashboard({ user }: { user: UserContext }) {
  const [metrics, setMetrics] = useState<any>(null);
  const [encounters, setEncounters] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/metrics?role=${user.role}&facility_id=${user.facility_id}`)
      .then(res => res.json())
      .then(data => setMetrics(data));

    fetch(`/api/encounters?facility_id=${user.facility_id}`)
      .then(res => res.json())
      .then(data => setEncounters(data));
  }, [user]);

  if (!metrics) return <div className="flex items-center justify-center h-full">Loading analytics...</div>;

  const pendingFollowups = [
    { id: 1, name: 'Aisha Mohammed', type: 'HTN Follow-up', due: 'Today', status: 'Pending' },
    { id: 2, name: 'Ibrahim Musa', type: 'DM Screening', due: 'Tomorrow', status: 'Scheduled' },
    { id: 3, name: 'Fatima Sani', type: 'High BP Alert', due: 'Overdue', status: 'Urgent' },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">{metrics.facilityName || 'Facility Dashboard'}</h2>
        <p className="text-sm text-slate-500">Data Entry Officer Operations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Patients Screened" value={metrics.totalPatients.toLocaleString()} icon={<Users size={24} />} color="bg-blue-500" />
        <MetricCard title="High Risk Alerts" value={metrics.highRiskPatients.toLocaleString()} icon={<ShieldAlert size={24} />} color="bg-red-500" />
        <MetricCard title="Pending Follow-ups" value="12" icon={<Calendar size={24} />} color="bg-orange-500" />
        <MetricCard title="Referrals Out" value="5" icon={<Activity size={24} />} color="bg-indigo-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">CHW Task List</h3>
          <div className="space-y-4">
            {pendingFollowups.map(task => (
              <div key={task.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                <div>
                  <p className="font-medium text-gray-900">{task.name}</p>
                  <p className="text-sm text-gray-500">{task.type}</p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    task.status === 'Urgent' ? 'bg-red-100 text-red-800' :
                    task.status === 'Pending' ? 'bg-orange-100 text-orange-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {task.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">Due: {task.due}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            View All Tasks
          </button>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Recent Encounters</h3>
          <div className="space-y-4">
            {encounters.length === 0 ? (
              <p className="text-sm text-gray-500">No recent encounters found for this facility.</p>
            ) : (
              encounters.map(enc => (
                <div key={enc.id} className="flex items-center gap-4 p-3 border-b border-gray-100 last:border-0">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 font-medium">
                    {enc.patient_name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{enc.patient_name}</p>
                    <p className="text-sm text-gray-500">
                      BP: {enc.bp_systolic}/{enc.bp_diastolic} • Glucose: {enc.glucose || 'N/A'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      enc.risk_level === 'high-risk' ? 'bg-red-100 text-red-700' :
                      enc.risk_level === 'pre-disease' ? 'bg-orange-100 text-orange-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {enc.risk_level}
                    </span>
                    <p className="text-xs text-gray-400 mt-1">{new Date(enc.date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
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
