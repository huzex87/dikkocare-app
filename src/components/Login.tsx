import { useState, useEffect } from 'react';
import { UserContext, Role } from '../App';
import { Shield, ArrowRight, Activity, Building, MapPin, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function Login({ onLogin }: { onLogin: (user: UserContext) => void }) {
  const [facilities, setFacilities] = useState<any[]>([]);
  const [lgas, setLgas] = useState<any[]>([]);
  
  const [role, setRole] = useState<Role>('CHEW');
  const [facilityId, setFacilityId] = useState('');
  const [lgaId, setLgaId] = useState('');
  const [step, setStep] = useState(1);
  const [password, setPassword] = useState('');
  const [pendingContext, setPendingContext] = useState<UserContext | null>(null);
  const [isLogoLoaded, setIsLogoLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/facilities').then(r => r.json()).then(data => {
      setFacilities(data);
      if (data.length > 0) setFacilityId(data[0].id.toString());
    });
    fetch('/api/lgas').then(r => r.json()).then(data => {
      setLgas(data);
      if (data.length > 0) setLgaId(data[0].id.toString());
    });
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    let context: UserContext;
    
    if (role === 'CHEW') {
      const f = facilities.find(f => f.id.toString() === facilityId);
      context = {
        role: 'CHEW',
        facility_id: f.id,
        lga_id: f.lga_id,
        zone_id: f.zone_id,
        email: `chew.${f.id}@dikkocare.gov`,
        name: `Data Entry Officer (${f.name})`
      };
    } else if (role === 'LGA_SUPERVISOR') {
      const l = lgas.find(l => l.id.toString() === lgaId);
      context = {
        role: 'LGA_SUPERVISOR',
        lga_id: l.id,
        zone_id: l.zone_id,
        email: `lga.${l.id}@dikkocare.gov`,
        name: `${l.name} LGA Supervisor`
      };
    } else if (role === 'M&E') {
      context = { role: 'M&E', email: 'me@dikkocare.gov', name: 'State M&E Officer' };
    } else if (role === 'KSPHCA') {
      context = { role: 'KSPHCA', email: 'ksphca@dikkocare.gov', name: 'KSPHCA Director' };
    } else {
      context = { role: 'MOH', email: 'moh@dikkocare.gov', name: 'Hon. Commissioner MOH' };
    }

    setPendingContext(context);
    setStep(2);
  };

  const handleFinalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingContext) {
      logActivity(pendingContext);
      onLogin(pendingContext);
    }
  };

  const logActivity = (context: UserContext) => {
    if (context.role === 'CHEW' || context.role === 'Clinician') {
      fetch('/api/activity-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_name: context.name,
          role: context.role,
          facility_id: context.facility_id,
          lga_id: context.lga_id,
          action: 'Logged in'
        })
      }).catch(console.error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 border-t-4 border-emerald-500 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans relative overflow-hidden">
      {/* Dynamic Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], x: [0, 80, 0], y: [0, 40, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 -left-20 w-[40rem] h-[40rem] rounded-full bg-emerald-400/20 mix-blend-multiply blur-[100px]"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], x: [0, -60, 0], y: [0, 80, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-20 -right-20 w-[35rem] h-[35rem] rounded-full bg-blue-400/20 mix-blend-multiply blur-[100px]"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], x: [0, 50, 0], y: [0, -50, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute -bottom-40 left-1/4 w-[45rem] h-[45rem] rounded-full bg-teal-300/20 mix-blend-multiply blur-[100px]"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <div className="flex justify-center mb-6 relative h-32 sm:h-40">
          {!isLogoLoaded && (
            <div className="absolute inset-0 flex items-center justify-center w-full h-full">
              <div className="w-32 h-32 sm:w-40 sm:h-40 bg-slate-200/50 rounded-3xl animate-pulse"></div>
            </div>
          )}
          <img 
            src="/dikkocare-brand.png" 
            alt="DIKKOCARE Logo" 
            onLoad={() => setIsLogoLoaded(true)}
            className={`h-32 sm:h-40 w-auto object-contain drop-shadow-2xl transition-opacity duration-700 ${isLogoLoaded ? 'opacity-100' : 'opacity-0'}`} 
          />
        </div>
        <h2 className="text-center text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Welcome to DIKKOCARE</h2>
        <p className="text-center text-sm text-emerald-600 uppercase tracking-widest font-bold">
          System Access Portal
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <div className="bg-white/70 backdrop-blur-2xl py-10 px-6 shadow-[0_8px_30px_rgb(0,0,0,0.08)] sm:rounded-3xl sm:px-12 border border-white">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.form 
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6" 
                onSubmit={handleLogin}
              >
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Select Role
                  </label>
                  <div className="relative rounded-xl shadow-sm group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Shield className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Role)}
                      className="focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 block w-full pl-10 sm:text-sm border-slate-200 rounded-xl py-3 border outline-none transition-all appearance-none bg-white/50 hover:bg-white"
                    >
                      <option value="CHEW">Facility Data Entry Officer</option>
                      <option value="LGA_SUPERVISOR">LGA Supervisor</option>
                      <option value="M&E">M&E Officer (Statewide)</option>
                      <option value="KSPHCA">KSPHCA Admin (PHC-wide)</option>
                      <option value="MOH">MOH Executive (Statewide)</option>
                    </select>
                  </div>
                </div>

                <AnimatePresence>
                  {role === 'CHEW' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Select Facility
                        </label>
                        <div className="relative rounded-xl shadow-sm group">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Building className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                          </div>
                          <select
                            value={facilityId}
                            onChange={(e) => setFacilityId(e.target.value)}
                            className="focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 block w-full pl-10 sm:text-sm border-slate-200 rounded-xl py-3 border outline-none transition-all appearance-none bg-white/50 hover:bg-white"
                          >
                            {facilities.map(f => (
                              <option key={f.id} value={f.id}>{f.name} ({f.facility_type}) - {f.lga_name} LGA</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {role === 'LGA_SUPERVISOR' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Select LGA
                        </label>
                        <div className="relative rounded-xl shadow-sm group">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <MapPin className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                          </div>
                          <select
                            value={lgaId}
                            onChange={(e) => setLgaId(e.target.value)}
                            className="focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 block w-full pl-10 sm:text-sm border-slate-200 rounded-xl py-3 border outline-none transition-all appearance-none bg-white/50 hover:bg-white"
                          >
                            {lgas.map(l => (
                              <option key={l.id} value={l.id}>{l.name} LGA</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="pt-2">
                  <motion.button
                    whileHover={{ scale: 1.02, boxShadow: "0px 10px 20px rgba(16, 185, 129, 0.3)" }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-emerald-500/30 text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.form>
            ) : (
              <motion.form 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6" 
                onSubmit={handleFinalLogin}
              >
                <div>
                  <div className="mb-6 p-4 bg-slate-50/50 rounded-xl border border-slate-200/60 backdrop-blur-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Authenticating as</p>
                    <p className="font-semibold text-slate-900">{pendingContext?.name}</p>
                    <p className="text-sm text-slate-500">{pendingContext?.email}</p>
                  </div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative rounded-xl shadow-sm group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                    </div>
                    <input
                      type="password"
                      required
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 block w-full pl-10 sm:text-sm border-slate-200 rounded-xl py-3 border outline-none transition-all bg-white/50 hover:bg-white"
                      placeholder="Enter your password"
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400 flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    For this demo, any password will work.
                  </p>
                </div>
                <div className="flex gap-3 pt-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-1/3 flex justify-center items-center py-3.5 px-4 border border-slate-200 rounded-xl shadow-sm text-sm font-bold text-slate-700 bg-white/80 hover:bg-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all backdrop-blur-sm"
                  >
                    Back
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02, boxShadow: "0px 10px 20px rgba(16, 185, 129, 0.3)" }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-2/3 flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-emerald-500/30 text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all"
                  >
                    Secure Login
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
