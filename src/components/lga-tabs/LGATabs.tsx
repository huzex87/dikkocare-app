import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { Activity, Users, ShieldAlert, MapPin, Building, Activity as Pulse, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8b5cf6', '#f43f5e'];

export function FacilitiesTab() {
  const data = [
    { id: 1, name: 'CHC Funtua', type: 'Comprehensive', patients: 1245, status: 'Active', completeness: '95%', lat: 11.5233, lng: 7.3090 },
    { id: 2, name: 'PHC Maska', type: 'Primary', patients: 432, status: 'Active', completeness: '88%', lat: 11.5540, lng: 7.2880 },
    { id: 3, name: 'GH Funtua', type: 'General', patients: 890, status: 'Minor Delays', completeness: '92%', lat: 11.5120, lng: 7.3200 },
    { id: 4, name: 'IWC Makera', type: 'Ward Center', patients: 156, status: 'Offline', completeness: '45%', lat: 11.5400, lng: 7.3500 },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Facilities</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">14</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Active Syncing (24h)</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">11 <span className="text-sm">/ 14</span></p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Critical Alerts</p>
          <p className="text-3xl font-bold text-red-500 mt-1">2</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[400px]">
          <div className="p-5 border-b border-slate-200">
            <h3 className="font-semibold text-slate-800">Facility Map</h3>
          </div>
          <div className="flex-1 bg-slate-100 relative z-0">
            <MapContainer center={[11.5300, 7.3100]} zoom={12} style={{ height: '100%', width: '100%', zIndex: 0 }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {data.map(facility => (
                <Marker key={facility.id} position={[facility.lat, facility.lng]}>
                  <Popup>
                    <div className="text-sm">
                      <p className="font-bold mb-1">{facility.name}</p>
                      <p className="mb-0"><span className="text-slate-500">Type:</span> {facility.type}</p>
                      <p className="mb-0"><span className="text-slate-500">Status:</span> <span className={`font-semibold ${
                        facility.status === 'Active' ? 'text-emerald-600' :
                        facility.status === 'Offline' ? 'text-red-600' :
                        'text-orange-600'
                      }`}>{facility.status}</span></p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[400px]">
          <div className="p-5 border-b border-slate-200">
            <h3 className="font-semibold text-slate-800">Facility Network Status</h3>
          </div>
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm">
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-4 font-medium">Facility Name</th>
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map(f => (
                  <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-900 flex items-center gap-2">
                      <Building className="w-4 h-4 text-slate-400" /> {f.name}
                    </td>
                    <td className="p-4 text-slate-600">{f.type}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                        f.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                        f.status === 'Offline' ? 'bg-red-100 text-red-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {f.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function WorkforceTab() {
  const deploymentData = [
    { name: 'CHC Funtua', chews: 12 },
    { name: 'GH Funtua', chews: 8 },
    { name: 'Maska PHC', chews: 5 },
    { name: 'Makera IWC', chews: 2 },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total CHEWs Assigned', value: 45, color: 'text-blue-600' },
          { label: 'Active Today', value: 38, color: 'text-emerald-600' },
          { label: 'On Leave', value: 3, color: 'text-orange-600' },
          { label: 'Avg Patients/CHEW', value: 124, color: 'text-purple-600' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">CHEW Deployment by Facility</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deploymentData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 12}} />
              <YAxis tick={{fontSize: 12}} />
              <Tooltip />
              <Bar dataKey="chews" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

export function CoverageTab() {
  const data = [
    { name: 'Screened', value: 12450 },
    { name: 'Unscreened Target', value: 48000 },
  ];
  
  const trend = [
    { month: 'Jan', screened: 1200 },
    { month: 'Feb', screened: 2100 },
    { month: 'Mar', screened: 3400 },
    { month: 'Apr', screened: 5750 },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">LGA Population Coverage</h3>
          <div className="h-64 flex items-center">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-4">
              <div>
                <p className="text-sm text-slate-500">Total Population Target</p>
                <p className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-700 to-slate-900">
                  {60450}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#0088FE]"></div>
                <span className="text-sm font-medium">Screened ({Math.round(12450/60450*100)}%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#00C49F]"></div>
                <span className="text-sm font-medium">Remaining ({Math.round(48000/60450*100)}%)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Screening Velocity (YTD)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip />
                <Area type="monotone" dataKey="screened" stroke="#8b5cf6" fill="#c4b5fd" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function FollowUpTab() {
  const followUps = [
    { id: 1, name: 'Hassan Bello', condition: 'Hypertension Stage 2', dueDate: 'Today', status: 'Pending', facility: 'CHC Funtua' },
    { id: 2, name: 'Aisha Musa', condition: 'Diabetes (High Risk)', dueDate: 'Yesterday', status: 'Missed', facility: 'PHC Maska' },
    { id: 3, name: 'Fatima Sani', condition: 'Pre-Eclampsia Check', dueDate: 'Tomorrow', status: 'Scheduled', facility: 'GH Funtua' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border-l-4 border-l-emerald-500 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Successful Follow-ups</p>
          <p className="text-3xl font-bold mt-1 text-slate-800">84%</p>
        </div>
        <div className="bg-white p-5 rounded-xl border-l-4 border-l-orange-500 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Pending This Week</p>
          <p className="text-3xl font-bold mt-1 text-slate-800">142</p>
        </div>
        <div className="bg-white p-5 rounded-xl border-l-4 border-l-red-500 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Missed (&gt;48h)</p>
          <p className="text-3xl font-bold mt-1 text-slate-800">28</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="p-5 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800">High-Priority Defaulters List</h3>
          <button className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-md hover:bg-blue-100">Export List</button>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <th className="p-4 font-medium">Patient Index</th>
              <th className="p-4 font-medium">Condition</th>
              <th className="p-4 font-medium">Due Date</th>
              <th className="p-4 font-medium">Assigned Facility</th>
              <th className="p-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {followUps.map(fu => (
              <tr key={fu.id} className="hover:bg-slate-50">
                <td className="p-4 font-medium">{fu.name}</td>
                <td className="p-4 text-slate-600">{fu.condition}</td>
                <td className="p-4 text-slate-600">{fu.dueDate}</td>
                <td className="p-4 text-slate-600">{fu.facility}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    fu.status === 'Pending' ? 'bg-orange-100 text-orange-800' :
                    fu.status === 'Missed' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {fu.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

export function ReferralsTab() {
  const trend = [
    { week: 'W1', pending: 12, completed: 40 },
    { week: 'W2', pending: 15, completed: 48 },
    { week: 'W3', pending: 8, completed: 52 },
    { week: 'W4', pending: 20, completed: 61 },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Referrals Outcome (Last 4 Weeks)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="completed" stackId="a" fill="#10b981" name="Closed/Admitted" />
              <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Pending Arrival" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}

export function DataQualityTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-6">Data Completeness Score</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-48 h-48 flex items-center justify-center rounded-full border-8 border-emerald-500">
              <div className="text-center">
                <span className="text-4xl font-extrabold text-slate-900">92%</span>
                <p className="text-sm text-slate-500 mt-1">LGA Average</p>
              </div>
            </div>
          </div>
          <p className="text-center text-sm text-slate-600 mt-6 mt-4">Top issues: Missing BP parameters (4%), Incomplete Next of Kin (2%).</p>
        </div>
        
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="p-5 border-b border-slate-200">
            <h3 className="font-semibold text-slate-800">Validation Flags</h3>
          </div>
          <div className="p-5 space-y-4 flex-1">
            <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
              <div className="p-2 bg-red-100 text-red-600 rounded-lg"><AlertCircle size={20} /></div>
              <div>
                <p className="font-medium text-slate-800">Implausible Blood Pressure Fields</p>
                <p className="text-sm text-slate-500">12 records at CHC Funtua show diastolic &gt; systolic.</p>
              </div>
            </div>
            <div className="flex gap-4 items-start">
              <div className="p-2 bg-orange-100 text-orange-600 rounded-lg"><Clock size={20} /></div>
              <div>
                <p className="font-medium text-slate-800">Delayed Syncing Detected</p>
                <p className="text-sm text-slate-500">Makera IWC hasn't synced in 48 hours. Cache nearing 100% full.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function ImplementationTrackingTab() {
  const steps = [
    { title: 'Base Facility Assessment', status: 'completed' },
    { title: 'Tablet Procurement & Provisioning', status: 'completed' },
    { title: 'CHEW Digital Literacy Training', status: 'completed' },
    { title: 'Go-Live (Group A Facilities)', status: 'in-progress' },
    { title: 'State API Integration', status: 'pending' }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
      <h3 className="font-semibold text-xl text-slate-800 mb-6">Phase 1 Rollout Checklist</h3>
      <div className="space-y-6">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center gap-4">
            <div className={`p-2 rounded-full ${
              step.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
              step.status === 'in-progress' ? 'bg-blue-100 text-blue-600' :
              'bg-slate-100 text-slate-400'
            }`}>
              {step.status === 'completed' ? <CheckCircle size={24} /> : 
               step.status === 'in-progress' ? <Activity size={24} /> : 
               <div className="w-6 h-6 border-2 border-slate-300 border-dashed rounded-full" />}
            </div>
            <div className="flex-1">
              <p className={`font-medium ${step.status === 'pending' ? 'text-slate-500' : 'text-slate-900'}`}>{step.title}</p>
              <div className="w-full bg-slate-100 h-2 mt-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${step.status === 'completed' ? 'bg-emerald-500 w-full' : step.status === 'in-progress' ? 'bg-blue-500 w-1/2 animate-pulse' : 'w-0'}`} 
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export function AlertsTab() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-4">
        <ShieldAlert className="text-red-500 shrink-0 mt-1" size={24} />
        <div>
          <h4 className="font-bold text-red-800">Critical: Rapid Malaria Cluster Detected</h4>
          <p className="text-red-600 text-sm mt-1">15 new cases reported within 48 hours at PHC Maska. Exceeds standard seasonal threshold by 300%. Immediate response vector recommended.</p>
          <span className="text-xs text-red-400 mt-2 block">System AI Trigger • 2 hours ago</span>
        </div>
        <button className="ml-auto bg-red-600 text-white px-4 py-2 text-sm rounded-lg hover:bg-red-700">Acknowledge</button>
      </div>

      <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-4">
        <MapPin className="text-orange-500 shrink-0 mt-1" size={24} />
        <div>
          <h4 className="font-bold text-orange-800">Warning: Antihypertensive Stockout Risk</h4>
          <p className="text-orange-600 text-sm mt-1">CHC Funtua projected to exhaust Amlodipine supply in 4 days based on current prescription burn rate.</p>
          <span className="text-xs text-orange-400 mt-2 block">Inventory Monitoring • 5 hours ago</span>
        </div>
        <button className="ml-auto bg-orange-100 text-orange-700 border border-orange-300 px-4 py-2 text-sm rounded-lg hover:bg-orange-200">View Logistics</button>
      </div>
    </motion.div>
  );
}
