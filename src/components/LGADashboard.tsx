import { useEffect, useState } from 'react';
import { UserContext } from '../App';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Users, ShieldAlert, MapPin, FileText, Clock, ChevronDown, CheckCircle, AlertTriangle, Eye, Edit } from 'lucide-react';

import { FacilitiesTab, WorkforceTab, CoverageTab, FollowUpTab, ReferralsTab, DataQualityTab, ImplementationTrackingTab, AlertsTab } from './lga-tabs/LGATabs';

const TABS = [
  'Overview', 'Facilities', 'Workforce', 'Coverage', 'Follow-up', 
  'Referrals', 'Data Quality', 'Implementation Tracking', 'Reports', 'Alerts'
];

export function LGADashboard({ user }: { user: UserContext }) {
  const [activeTab, setActiveTab] = useState('Overview');
  const [metrics, setMetrics] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [newReport, setNewReport] = useState({ title: '', type: 'Monthly Report', content: '' });

  useEffect(() => {
    fetch(`/api/metrics?role=${user.role}&lga_id=${user.lga_id}`)
      .then(res => res.json())
      .then(data => setMetrics(data));

    fetch(`/api/activity-logs?lga_id=${user.lga_id}`)
      .then(res => res.json())
      .then(data => setLogs(data));

    fetch(`/api/reports?lga_id=${user.lga_id}`)
      .then(res => res.json())
      .then(data => setReports(data));
  }, [user]);

  const submitReport = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author_name: user.name,
        lga_id: user.lga_id,
        title: newReport.title,
        type: newReport.type,
        content: newReport.content,
        status: 'Submitted'
      })
    }).then(() => {
      setNewReport({ title: '', type: 'Monthly Report', content: '' });
      fetch(`/api/reports?lga_id=${user.lga_id}`)
        .then(res => res.json())
        .then(data => setReports(data));
    });
  };

  if (!metrics) return <div className="flex items-center justify-center h-full">Loading LGA Command Center...</div>;

  const facilityData = [
    { name: 'CHC Funtua', screening: 450, followups: 320, dataQuality: 95 },
    { name: 'GH Funtua', screening: 200, followups: 150, dataQuality: 88 },
    { name: 'IWC Funtua', screening: 120, followups: 90, dataQuality: 92 },
  ];

  return (
    <div className="bg-slate-50 min-h-full font-sans flex flex-col">
      {/* Global Filter Bar */}
      <div className="bg-white border-b border-slate-200 p-4 flex flex-wrap items-center gap-6 shadow-sm text-sm">
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">Date Range:</span>
          <select className="border border-slate-300 rounded-md px-3 py-1.5 bg-slate-50 outline-none text-slate-700 focus:border-blue-500"><option>Last 30 Days</option><option>This Quarter</option></select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">Facility:</span>
          <select className="border border-slate-300 rounded-md px-3 py-1.5 bg-slate-50 outline-none text-slate-700 focus:border-blue-500"><option>All Facilities</option></select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">Facility Type:</span>
          <select className="border border-slate-300 rounded-md px-3 py-1.5 bg-slate-50 outline-none text-slate-700 focus:border-blue-500"><option>All Types (PHC/GH/MCH/IWC)</option></select>
        </div>
      </div>

      {/* Primary Navigation */}
      <div className="bg-white border-b border-slate-200 px-6 pt-4 overflow-x-auto">
        <div className="flex space-x-6 min-w-max">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors relative whitespace-nowrap ${
                activeTab === tab 
                  ? 'text-blue-600' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6 flex-1">
        {activeTab === 'Overview' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <MetricCard title="Total Screened (LGA)" value={metrics.totalPatients.toLocaleString()} icon={<Users size={20} />} color="bg-blue-600" />
              <MetricCard title="Active Facilities" value="3" icon={<MapPin size={20} />} color="bg-indigo-600" />
              <MetricCard title="Follow-up Rate" value="78%" icon={<Activity size={20} />} color="bg-emerald-600" />
              <MetricCard title="Referral Rate" value="12%" icon={<AlertTriangle size={20} />} color="bg-orange-500" />
              <MetricCard title="Insurance Linkage" value="45%" icon={<CheckCircle size={20} />} color="bg-purple-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">Facility Comparison (Ranking)</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={facilityData} layout="vertical" margin={{ left: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                      <XAxis type="number" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                      <YAxis dataKey="name" type="category" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{fill: '#f8fafc'}} />
                      <Bar dataKey="screening" name="Screened" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                      <Bar dataKey="dataQuality" name="Data Quality %" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-800">
                  <Clock className="w-5 h-5 text-slate-500" />
                  Recent Field Activity
                </h3>
                <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                  {logs.length === 0 ? (
                    <p className="text-slate-500 text-sm">No recent activity.</p>
                  ) : (
                    logs.slice(0, 8).map(log => (
                      <div key={log.id} className="p-3 border border-slate-100 rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-medium text-sm text-slate-900">{log.user_name}</span>
                          <span className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="text-sm text-slate-600">
                          <span className="font-medium text-blue-600">{log.action}</span> at {log.facility_name}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Reports' && (
          <div className="space-y-6 animate-in fade-in duration-300 max-w-5xl mx-auto">
            
            {/* Report Authoring Form */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-800">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Submit New Report
                </h3>
                <span className="text-xs font-medium bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full border border-blue-100">
                  Drafting as {user.name}
                </span>
              </div>
              
              <form onSubmit={submitReport} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Report Title</label>
                    <input 
                      type="text" 
                      required
                      value={newReport.title}
                      onChange={e => setNewReport({...newReport, title: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow text-sm"
                      placeholder="e.g., Low Follow-up Rate in Funtua PHCs"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Report Type</label>
                    <div className="relative">
                      <select 
                        value={newReport.type}
                        onChange={e => setNewReport({...newReport, type: e.target.value})}
                        className="w-full border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none text-sm bg-white"
                      >
                        <option value="Weekly Report">Weekly Report</option>
                        <option value="Monthly Report">Monthly Report</option>
                        <option value="Supervisory Visit Report">Supervisory Visit Report</option>
                        <option value="Incident Report">Incident Report</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Content & Observations</label>
                  <textarea 
                    required
                    rows={5}
                    value={newReport.content}
                    onChange={e => setNewReport({...newReport, content: e.target.value})}
                    className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y text-sm"
                    placeholder="Detail your observations, issues identified, and actions initiated..."
                  />
                </div>
                
                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <button type="submit" className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 text-sm">
                    Submit to KSPHCA <CheckCircle className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* Submitted Reports Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-800">Submitted Reports</h3>
                <div className="text-sm text-slate-500">Showing {reports.length} reports</div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                      <th className="p-4 font-medium">Date</th>
                      <th className="p-4 font-medium">Title</th>
                      <th className="p-4 font-medium">Type</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500 text-sm">
                          No reports submitted yet.
                        </td>
                      </tr>
                    ) : (
                      reports.map(report => (
                        <tr key={report.id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="p-4 text-sm text-slate-600 whitespace-nowrap">
                            {new Date(report.timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="p-4 text-sm font-medium text-slate-900 max-w-xs truncate">
                            {report.title}
                          </td>
                          <td className="p-4 text-sm text-slate-600 whitespace-nowrap">
                            {report.type}
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                              report.status === 'Submitted' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              report.status === 'Reviewed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                              report.status === 'Feedback Issued' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                              'bg-slate-100 text-slate-700 border-slate-200'
                            }`}>
                              {report.status}
                            </span>
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              {report.status === 'Draft' && (
                                <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="Edit">
                                  <Edit className="w-4 h-4" />
                                </button>
                              )}
                              <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" title="View Full Report">
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Module Renderers */}
        {activeTab === 'Facilities' && <FacilitiesTab />}
        {activeTab === 'Workforce' && <WorkforceTab />}
        {activeTab === 'Coverage' && <CoverageTab />}
        {activeTab === 'Follow-up' && <FollowUpTab />}
        {activeTab === 'Referrals' && <ReferralsTab />}
        {activeTab === 'Data Quality' && <DataQualityTab />}
        {activeTab === 'Implementation Tracking' && <ImplementationTrackingTab />}
        {activeTab === 'Alerts' && <AlertsTab />}

      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: { title: string, value: string | number, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2.5 rounded-lg text-white ${color} shadow-sm`}>
          {icon}
        </div>
      </div>
      <div>
        <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
        <p className="text-sm font-medium text-slate-500 mt-1">{title}</p>
      </div>
    </div>
  );
}
