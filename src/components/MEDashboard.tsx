import { useState, useEffect } from 'react';
import { UserContext } from '../App';
import { Download, Filter, Activity, Users, ShieldAlert, HeartPulse, TrendingUp, Map, Database, FileText } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ComposedChart, Line } from 'recharts';

const TABS = ['Overview', 'Coverage', 'Care Cascade', 'Cohorts', 'Referrals', 'Data Quality', 'Facilities', 'Reports'];

export function MEDashboard({ user }: { user: UserContext }) {
  const [activeTab, setActiveTab] = useState('Overview');
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/metrics?role=${user.role}`)
      .then(res => res.json())
      .then(data => setMetrics(data));
  }, [user]);

  const handleExport = () => {
    if (!metrics) return;
    
    // Simple CSV export logic
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Patients Screened', metrics.totalPatients],
      ['Total Encounters', metrics.totalEncounters],
      ['High Risk Patients', metrics.highRiskPatients],
    ];
    
    if (metrics.zoneBreakdown) {
      metrics.zoneBreakdown.forEach((z: any) => {
        rows.push([`Zone: ${z.name} Patients`, z.patient_count]);
      });
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "dikkocare_me_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!metrics) return <div className="flex items-center justify-center h-full">Loading comprehensive analytics...</div>;

  const trendData = [
    { month: 'Jan', screening: 4000, control: 30 },
    { month: 'Feb', screening: 5500, control: 35 },
    { month: 'Mar', screening: 7200, control: 42 },
    { month: 'Apr', screening: 8100, control: 48 },
    { month: 'May', screening: 9500, control: 55 },
    { month: 'Jun', screening: 11200, control: 62 },
  ];

  const cascadeData = [
    { stage: 'Screened', count: 15000, fill: '#3b82f6' },
    { stage: 'Diagnosed', count: 4500, fill: '#f59e0b' },
    { stage: 'Linked to Care', count: 3800, fill: '#8b5cf6' },
    { stage: 'Retained (3mo)', count: 2900, fill: '#10b981' },
    { stage: 'Controlled (BP/BS)', count: 1800, fill: '#059669' },
  ];

  return (
    <div className="space-y-6 flex flex-col h-full">
      {/* Global Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-4 items-center justify-between shrink-0">
        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <Filter className="w-5 h-5 text-emerald-600" />
          Global Filters:
        </div>
        <div className="flex flex-wrap gap-3 flex-1 ml-4">
          <select className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50">
            <option>Last 30 Days</option>
            <option>This Quarter</option>
            <option>Year to Date</option>
          </select>
          <select className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50">
            <option>All Zones</option>
            <option>Funtua Zone</option>
            <option>Daura Zone</option>
            <option>Katsina Zone</option>
          </select>
          <select className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50">
            <option>All Facility Types</option>
            <option>PHC</option>
            <option>General Hospital</option>
          </select>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Data (CSV)
        </button>
      </div>

      {/* Top Navigation */}
      <div className="bg-white border-b border-slate-200 shrink-0 overflow-x-auto">
        <div className="flex space-x-1 px-2">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab 
                  ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto pb-8">
        {activeTab === 'Overview' && (
          <div className="space-y-6">
            {/* KPI Strip */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <KpiCard title="Total Screened" value="15,240" trend="+12%" icon={<Users />} color="blue" />
              <KpiCard title="HTN Detected" value="28.5%" trend="+2.1%" icon={<HeartPulse />} color="red" />
              <KpiCard title="DM Detected" value="11.2%" trend="+0.5%" icon={<Activity />} color="orange" />
              <KpiCard title="Linkage Rate" value="84.4%" trend="+5%" icon={<Map />} color="purple" />
              <KpiCard title="Retention Rate" value="76.1%" trend="-1.2%" icon={<TrendingUp />} color="emerald" />
              <KpiCard title="Data Quality" value="94%" trend="+1%" icon={<Database />} color="indigo" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Trend Panel */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">Screening & Control Trends</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Bar yAxisId="left" dataKey="screening" name="Total Screened" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="control" name="BP Control %" stroke="#10b981" strokeWidth={3} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Alerts Engine */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                <h3 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                  Alert Engine
                </h3>
                <div className="flex-1 space-y-3">
                  <AlertItem type="critical" message="Low retention rate detected in Daura LGA (< 60%)" />
                  <AlertItem type="warning" message="Spike in high BP cases at CHC Funtua this week" />
                  <AlertItem type="warning" message="Data submission delayed for 3 facilities in Kankia" />
                  <AlertItem type="info" message="Statewide screening target reached for Q2" />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Care Cascade' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">NCD Care Cascade</h3>
                  <p className="text-sm text-slate-500">Measuring drop-off at each stage of the clinical pathway</p>
                </div>
              </div>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cascadeData} layout="vertical" margin={{ left: 120, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" />
                    <YAxis dataKey="stage" type="category" width={100} tick={{ fill: '#475569', fontWeight: 500 }} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} />
                    <Bar dataKey="count" name="Patients" radius={[0, 4, 4, 0]}>
                      {cascadeData.map((entry, index) => (
                        <cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Placeholders for other tabs */}
        {['Coverage', 'Cohorts', 'Referrals', 'Data Quality', 'Facilities', 'Reports'].includes(activeTab) && (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded-xl border border-slate-200 border-dashed">
            <FileText className="w-12 h-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-700">{activeTab} Module</h3>
            <p className="text-slate-500">This module is currently under development.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ title, value, trend, icon, color }: { title: string, value: string, trend: string, icon: any, color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  const isPositive = trend.startsWith('+');

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col">
      <div className="flex justify-between items-start mb-2">
        <div className={`p-2 rounded-lg ${colorMap[color]}`}>
          {icon}
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
          {trend}
        </span>
      </div>
      <h4 className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-1">{title}</h4>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function AlertItem({ type, message }: { type: 'critical' | 'warning' | 'info', message: string }) {
  const styles = {
    critical: 'border-l-4 border-red-500 bg-red-50 text-red-800',
    warning: 'border-l-4 border-orange-500 bg-orange-50 text-orange-800',
    info: 'border-l-4 border-blue-500 bg-blue-50 text-blue-800',
  };

  return (
    <div className={`p-3 rounded-r-lg text-sm font-medium ${styles[type]}`}>
      {message}
    </div>
  );
}
