import { useState, useEffect } from 'react';
import { UserContext } from '../App';
import { BarChart2, ChevronDown, Map, Bell, Star, MoreHorizontal } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

export function KSPHCADashboard({ user }: { user: UserContext }) {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/metrics?role=${user.role}`)
      .then(res => res.json())
      .then(data => setMetrics(data));
  }, [user]);

  if (!metrics) return <div className="flex items-center justify-center h-full">Loading overview...</div>;

  const ageData = [
    { name: 'Over 65', value: 12000, color: '#0078D4', percentage: '22.68%' },
    { name: '18-35', value: 11000, color: '#002050', percentage: '21.92%' },
    { name: '51-65', value: 11000, color: '#D83B01', percentage: '20.87%' },
    { name: '36-50', value: 9000, color: '#9333EA', percentage: '17.53%' },
    { name: 'Under 18', value: 9000, color: '#EC4899', percentage: '17.00%' },
  ];

  const conditionData = [
    { name: 'Hypertension', patients: 52000 },
    { name: 'Type 2 Diabetes', patients: 45000 },
    { name: 'Severe Malaria', patients: 43000 },
    { name: 'Malnutrition', patients: 41000 },
    { name: 'Pneumonia', patients: 41000 },
  ];

  const stackedData = [
    { name: 'Funtua', Screened: 40, Diagnosed: 30, Linked: 20, Retained: 10 },
    { name: 'Daura', Screened: 35, Diagnosed: 35, Linked: 15, Retained: 15 },
    { name: 'Katsina', Screened: 45, Diagnosed: 25, Linked: 20, Retained: 10 },
  ];

  return (
    <div className="bg-slate-50 min-h-full p-6 font-sans">
      {/* Power BI style container */}
      <div className="bg-white border border-slate-200 shadow-sm flex flex-col min-h-[800px]">
        
        {/* Header */}
        <div className="border-b border-slate-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-1.5 rounded text-white">
              <BarChart2 className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800">Overview</h2>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <Star className="w-5 h-5 cursor-pointer hover:text-slate-600" />
            <Bell className="w-5 h-5 cursor-pointer hover:text-slate-600" />
            <MoreHorizontal className="w-5 h-5 cursor-pointer hover:text-slate-600" />
          </div>
        </div>

        {/* Filters */}
        <div className="px-8 py-4 flex flex-wrap gap-8 text-sm">
          <FilterSelect label="Age" defaultValue="All" />
          <FilterSelect label="Gender" defaultValue="All" />
          <FilterSelect label="Zone" defaultValue="Multiple selections" />
          <FilterSelect label="Condition" defaultValue="All" />
        </div>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8 flex-1">
          
          {/* KPIs */}
          <div>
            <h3 className="text-sm font-medium text-slate-700 mb-2">Patients across risk levels</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <KpiCard title="Total no of patients" value="52K" color="border-blue-900" />
              <KpiCard title="High Risk" value="26K" color="border-pink-500" />
              <KpiCard title="Moderate Risk" value="26K" color="border-blue-400" />
              <KpiCard title="Low Risk" value="0" color="border-purple-600" />
            </div>
          </div>

          {/* Middle Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Age Donut */}
            <div className="bg-white border border-slate-200 p-4 shadow-sm">
              <h3 className="text-sm font-medium text-slate-700 mb-4">Patients across age groups</h3>
              <div className="h-64 flex items-center">
                <div className="flex-1 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie 
                        data={ageData} 
                        innerRadius={65} 
                        outerRadius={90} 
                        dataKey="value" 
                        stroke="none"
                      >
                        {ageData.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <Tooltip formatter={(value) => `${(Number(value)/1000).toFixed(0)}K`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-48 flex flex-col justify-center gap-3 text-xs">
                  <div className="font-medium text-slate-500 mb-1">Age Group</div>
                  {ageData.map(item => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-slate-600 flex-1">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Conditions Bar */}
            <div className="bg-white border border-slate-200 p-4 shadow-sm">
              <h3 className="text-sm font-medium text-slate-700 mb-4">Patients by Medical Condition</h3>
              <div className="h-64 flex flex-col">
                <div className="text-[10px] text-slate-500 -rotate-90 absolute -ml-6 mt-24">Medical Condition</div>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={conditionData} layout="vertical" margin={{left: 80, right: 20, top: 10, bottom: 20}}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} tickFormatter={(v) => v === 0 ? '0K' : `${v/1000}K`} />
                    <YAxis dataKey="name" type="category" tick={{fontSize: 10, fill: '#64748b'}} width={100} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#f8fafc'}} formatter={(value) => `${(Number(value)/1000).toFixed(0)}K`} />
                    <Bar dataKey="patients" fill="#0078D4" barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="text-center text-[10px] text-slate-500 mt-1">Patients</div>
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Map Placeholder */}
            <div className="bg-white border border-slate-200 p-4 shadow-sm">
              <h3 className="text-sm font-medium text-slate-700 mb-4">Number of patients by LGA</h3>
              <div className="h-64 bg-blue-50/50 relative overflow-hidden border border-slate-100">
                {/* Abstract map representation */}
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <Map className="w-full h-full text-blue-300 p-8" />
                </div>
                <div className="absolute top-[30%] left-[40%] flex flex-col items-center">
                  <div className="w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)] border-2 border-white"></div>
                  <span className="text-[10px] font-bold text-slate-700 mt-1">FUNTUA</span>
                </div>
                <div className="absolute top-[60%] left-[60%] flex flex-col items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)] border-2 border-white"></div>
                  <span className="text-[10px] font-bold text-slate-700 mt-1">DAURA</span>
                </div>
                <div className="absolute top-[40%] left-[70%] flex flex-col items-center">
                  <div className="w-5 h-5 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.8)] border-2 border-white"></div>
                  <span className="text-[10px] font-bold text-slate-700 mt-1">KATSINA</span>
                </div>
                <div className="absolute bottom-2 left-2 text-[9px] text-slate-400">
                  © 2026 DIKKOCARE Geospatial Data
                </div>
              </div>
            </div>

            {/* Stacked Bar */}
            <div className="bg-white border border-slate-200 p-4 shadow-sm">
              <h3 className="text-sm font-medium text-slate-700 mb-4">No of patients by Zone and Status</h3>
              <div className="h-64 flex flex-col">
                <div className="flex items-center gap-4 text-[10px] text-slate-600 mb-4">
                  <span className="font-medium">Status</span>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#0078D4]"></div> Screened</div>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#002050]"></div> Diagnosed</div>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#D83B01]"></div> Linked</div>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#9333EA]"></div> Retained</div>
                </div>
                <div className="text-[10px] text-slate-500 -rotate-90 absolute -ml-4 mt-24">Zone</div>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stackedData} layout="vertical" stackOffset="expand" margin={{left: 50, right: 10, top: 0, bottom: 20}}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f1f5f9" />
                    <XAxis type="number" tickFormatter={(v) => `${v * 100}%`} tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" tick={{fontSize: 10, fill: '#64748b'}} width={60} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: '#f8fafc'}} />
                    <Bar dataKey="Screened" stackId="a" fill="#0078D4" barSize={24} />
                    <Bar dataKey="Diagnosed" stackId="a" fill="#002050" barSize={24} />
                    <Bar dataKey="Linked" stackId="a" fill="#D83B01" barSize={24} />
                    <Bar dataKey="Retained" stackId="a" fill="#9333EA" barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
                <div className="text-center text-[10px] text-slate-500 mt-1">No of patients</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function FilterSelect({ label, defaultValue }: { label: string, defaultValue: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-slate-600">{label}</span>
      <div className="flex items-center justify-between border-b border-slate-300 pb-1 min-w-[120px] cursor-pointer hover:border-slate-400 transition-colors">
        <span className="text-slate-800">{defaultValue}</span>
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </div>
    </div>
  );
}

function KpiCard({ title, value, color }: { title: string, value: string, color: string }) {
  return (
    <div className={`bg-white border border-slate-200 border-t-4 ${color} p-4 flex flex-col justify-between`}>
      <span className="text-sm text-slate-800 font-medium">{title}</span>
      <span className="text-3xl font-normal text-slate-900 mt-3">{value}</span>
    </div>
  );
}
