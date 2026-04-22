import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { Activity, Users, Map, ShieldAlert, FileText, Settings, LayoutDashboard, LogOut } from 'lucide-react';
import { cn } from './lib/utils';
import { StateDashboard } from './components/StateDashboard';
import { ZoneDashboard } from './components/ZoneDashboard';
import { LGADashboard } from './components/LGADashboard';
import { FacilityDashboard } from './components/FacilityDashboard';
import { Login } from './components/Login';
import { PatientsPage } from './components/PatientsPage';
import { EncountersPage } from './components/EncountersPage';
import { ReferralsPage } from './components/ReferralsPage';
import { motion, AnimatePresence } from 'motion/react';

import { MEDashboard } from './components/MEDashboard';
import { KSPHCADashboard } from './components/KSPHCADashboard';

// Mock Auth Context
export type Role = 'CHEW' | 'Clinician' | 'LGA_SUPERVISOR' | 'M&E' | 'KSPHCA' | 'MOH';

export interface UserContext {
  role: Role;
  facility_id?: number;
  lga_id?: number;
  zone_id?: number;
  email: string;
  name: string;
}

export const DEMO_ACCOUNTS = [
  { email: 'chew.funtua@dikkocare.gov', label: 'Data Entry Officer (CHC Funtua)', value: 'CHEW', context: { role: 'CHEW' as Role, facility_id: 1, lga_id: 1, zone_id: 1, email: 'chew.funtua@dikkocare.gov', name: 'Dr. Amina (CHC Funtua)' } },
  { email: 'chew.daura@dikkocare.gov', label: 'Data Entry Officer (GH Daura)', value: 'CHEW', context: { role: 'CHEW' as Role, facility_id: 8, lga_id: 3, zone_id: 2, email: 'chew.daura@dikkocare.gov', name: 'Nurse Fatima (GH Daura)' } },
  { email: 'lga.funtua@dikkocare.gov', label: 'LGA Supervisor (Funtua)', value: 'LGA_SUPERVISOR', context: { role: 'LGA_SUPERVISOR' as Role, lga_id: 1, zone_id: 1, email: 'lga.funtua@dikkocare.gov', name: 'Funtua LGA Supervisor' } },
  { email: 'me@dikkocare.gov', label: 'M&E Officer (Statewide)', value: 'M&E', context: { role: 'M&E' as Role, email: 'me@dikkocare.gov', name: 'State M&E Officer' } },
  { email: 'ksphca@dikkocare.gov', label: 'KSPHCA Admin (PHC-wide)', value: 'KSPHCA', context: { role: 'KSPHCA' as Role, email: 'ksphca@dikkocare.gov', name: 'KSPHCA Director' } },
  { email: 'moh@dikkocare.gov', label: 'MOH Executive (Statewide)', value: 'MOH', context: { role: 'MOH' as Role, email: 'moh@dikkocare.gov', name: 'Hon. Commissioner MOH' } },
];

export default function App() {
  const [user, setUser] = useState<UserContext | null>(null);
  const [isLogoLoaded, setIsLogoLoaded] = useState(false);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <Router>
      <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
        {/* Sidebar */}
        <motion.aside 
          initial={{ x: -260 }}
          animate={{ x: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-64 bg-white/90 backdrop-blur-xl border-r border-slate-200 text-slate-900 flex flex-col z-20 shadow-xl shadow-slate-200/50"
        >
          <div className="p-6 flex flex-col items-center border-b border-slate-100/60 relative">
            {!isLogoLoaded && (
              <div className="h-20 w-4/5 bg-slate-200/50 rounded-2xl animate-pulse mb-3"></div>
            )}
            <motion.img 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: isLogoLoaded ? 1 : 0 }}
              transition={{ delay: 0.2 }}
              onLoad={() => setIsLogoLoaded(true)}
              src="/dikkocare-brand.png" 
              alt="DIKKOCARE Logo" 
              className={cn("h-20 w-auto object-contain drop-shadow-md transition-all duration-500",
                isLogoLoaded ? "mb-3 opacity-100 relative" : "absolute opacity-0 pointer-events-none"
              )} 
            />
            <p className="text-[10px] text-emerald-600 mt-1 uppercase tracking-widest text-center font-bold">Digital Health Platform</p>
          </div>
          
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            <NavLink 
              to="/" 
              className={({ isActive }) => 
                cn("flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200", 
                  isActive ? "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100/50" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900")
              }
            >
              <LayoutDashboard size={18} />
              <span className="font-medium">Dashboard</span>
            </NavLink>
            {(user.role === 'CHEW' || user.role === 'Clinician') && (
              <>
                <NavLink 
                  to="/patients" 
                  className={({ isActive }) => 
                    cn("flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200", 
                      isActive ? "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100/50" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900")
                  }
                >
                  <Users size={18} />
                  <span className="font-medium">Patients</span>
                </NavLink>
                <NavLink 
                  to="/encounters" 
                  className={({ isActive }) => 
                    cn("flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200", 
                      isActive ? "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100/50" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900")
                  }
                >
                  <Activity size={18} />
                  <span className="font-medium">Encounters</span>
                </NavLink>
                <NavLink 
                  to="/referrals" 
                  className={({ isActive }) => 
                    cn("flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200", 
                      isActive ? "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100/50" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900")
                  }
                >
                  <Map size={18} />
                  <span className="font-medium">Referrals</span>
                </NavLink>
              </>
            )}
          </nav>

          <div className="p-4 border-t border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-900 truncate max-w-[140px]">{user.name}</span>
                <span className="text-xs text-slate-500 font-medium">{user.role}</span>
              </div>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setUser(null)}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut size={18} />
              </motion.button>
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {/* Decorative background for main content area */}
          <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-slate-100 to-transparent -z-10"></div>
          
          <motion.header 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center px-8 justify-between shrink-0 z-10 sticky top-0"
          >
            <h2 className="text-lg font-semibold text-slate-800 tracking-tight">
              {user.role === 'MOH' && 'State Executive Dashboard (Bi-Weekly Summary)'}
              {user.role === 'KSPHCA' && 'Primary Healthcare System (Real-Time Analytics)'}
              {user.role === 'M&E' && 'Comprehensive M&E Dashboard'}
              {user.role === 'LGA_SUPERVISOR' && 'LGA Supervisory Dashboard'}
              {user.role === 'CHEW' && 'Facility Operations Dashboard'}
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                System Online
              </div>
            </div>
          </motion.header>
          
          <div className="flex-1 overflow-auto p-8 scroll-smooth">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <DashboardRouter user={user} />
                  </motion.div>
                } />
                <Route path="/patients" element={
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <PatientsPage user={user} />
                  </motion.div>
                } />
                <Route path="/encounters" element={
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <EncountersPage user={user} />
                  </motion.div>
                } />
                <Route path="/referrals" element={
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ReferralsPage user={user} />
                  </motion.div>
                } />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </Router>
  );
}

function DashboardRouter({ user }: { user: UserContext }) {
  if (user.role === 'M&E') {
    return <MEDashboard user={user} />;
  }
  if (user.role === 'KSPHCA') {
    return <KSPHCADashboard user={user} />;
  }
  if (user.role === 'MOH') {
    return <StateDashboard user={user} />;
  }
  if (user.role === 'LGA_SUPERVISOR') {
    return <LGADashboard user={user} />;
  }
  if (user.role === 'CHEW' || user.role === 'Clinician') {
    return <FacilityDashboard user={user} />;
  }
  return <div>Select a role</div>;
}
