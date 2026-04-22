import { useState, useMemo } from 'react';
import { Users, ArrowRight, ArrowLeft, CheckCircle, Activity, AlertTriangle, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { UserContext } from '../App';

function AccordionSection({ title, stepNum, isOpen, onToggle, children, isLast, onNext }: any) {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden mb-4 bg-white shadow-sm flex flex-col">
      <button 
        type="button" 
        onClick={onToggle}
        className={`w-full p-4 flex items-center justify-between text-left transition-colors ${isOpen ? 'bg-emerald-50 border-b border-emerald-100' : 'hover:bg-slate-50'}`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors ${isOpen ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-slate-100 border-slate-300 text-slate-500'}`}>
            {isOpen ? <ChevronDown size={16} /> : stepNum}
          </div>
          <h3 className={`font-semibold text-lg ${isOpen ? 'text-emerald-800' : 'text-slate-800'}`}>
            {title}
          </h3>
        </div>
        {isOpen ? <ChevronUp size={20} className="text-emerald-500" /> : <ChevronDown size={20} className="text-slate-400" />}
      </button>
      
      {isOpen && (
        <div className="p-6 md:p-8 animate-in fade-in slide-in-from-top-2 duration-200">
          {children}
          
          <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
            {!isLast ? (
              <button 
                type="button"
                onClick={onNext}
                className="bg-slate-900 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-sm"
              >
                Continue to Next Section <ChevronDown size={16} />
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}

export function PatientsPage({ user }: { user: UserContext }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState(0);
  
  const [formData, setFormData] = useState({
    // 1. Patient Info
    firstName: '', lastName: '', phone: '', altPhone: '', nin: '',
    // 2. Demographics
    age: '', sex: '', maritalStatus: '', education: '', occupation: '', residence: '', householdSize: '', income: '',
    // 3. Measurements
    weight: '', height: '', waist: '', hip: '', sysBP: '', diaBP: '', repeatSysBP: '', repeatDiaBP: '', pulse: '', fbs: '', rbs: '', hba1c: '',
    // 4. Clinical History
    knownHtn: 'No', htnDuration: '', knownDm: 'No', dmDuration: '', strokeHist: 'No', heartDiseaseHist: 'No',
    familyHtn: 'No', familyDm: 'No', familyStroke: 'No',
    onHtnMeds: 'No', htnMedType: '', onDmMeds: 'No', dmMedType: '', adherence: '',
    // 5. Lifestyle & Symptoms
    smoking: 'Never', alcohol: 'None', physicalActivity: 'Moderate', highSalt: 'No', fruitVeg: 'Adequate', sleepHours: '',
    headache: 'No', dizziness: 'No', blurredVision: 'No', chestPain: 'No', fatigue: 'No', polyuria: 'No',
    // 7. Follow-up & Referral
    followUpReq: 'No', followUpDate: '', followUpType: '',
    referralReq: 'No', referralFacility: '', referralReason: '',
    // 8. Insurance
    insuranceStatus: 'Not enrolled', insuranceScheme: '', enrollmentDate: '',
    // Community
    chwVisit: 'No', chwVisitCount: '', distance: '', transportDiff: 'No'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Auto-calculations
  const calculations = useMemo(() => {
    const weight = parseFloat(formData.weight);
    const heightCm = parseFloat(formData.height);
    const waist = parseFloat(formData.waist);
    const hip = parseFloat(formData.hip);
    const sysBP = parseFloat(formData.sysBP);
    const diaBP = parseFloat(formData.diaBP);
    const fbs = parseFloat(formData.fbs);

    let bmi = 0;
    if (weight > 0 && heightCm > 0) {
      const heightM = heightCm / 100;
      bmi = weight / (heightM * heightM);
    }

    let whtr = 0;
    if (waist > 0 && hip > 0) whtr = waist / hip;

    let pulsePressure = 0;
    let map = 0;
    if (sysBP > 0 && diaBP > 0) {
      pulsePressure = sysBP - diaBP;
      map = diaBP + (pulsePressure / 3);
    }

    let bpCategory = 'Normal';
    if (sysBP >= 140 || diaBP >= 90) bpCategory = 'Hypertension (Stage 2)';
    else if (sysBP >= 130 || diaBP >= 80) bpCategory = 'Hypertension (Stage 1)';
    else if (sysBP >= 120 && diaBP < 80) bpCategory = 'Elevated';

    let glucoseCategory = 'Normal';
    if (fbs >= 126) glucoseCategory = 'Diabetes';
    else if (fbs >= 100) glucoseCategory = 'Prediabetes';

    let riskLevel = 'Low';
    if (bpCategory.includes('Hypertension') || glucoseCategory === 'Diabetes' || formData.strokeHist === 'Yes' || formData.heartDiseaseHist === 'Yes') {
      riskLevel = 'High';
    } else if (bpCategory === 'Elevated' || glucoseCategory === 'Prediabetes' || bmi >= 25 || formData.smoking === 'Current') {
      riskLevel = 'Moderate';
    }

    return {
      bmi: bmi ? bmi.toFixed(1) : '-',
      whtr: whtr ? whtr.toFixed(2) : '-',
      pulsePressure: pulsePressure ? pulsePressure.toFixed(0) : '-',
      map: map ? map.toFixed(0) : '-',
      bpCategory,
      glucoseCategory,
      riskLevel
    };
  }, [formData]);

  const toggleAccordion = (index: number) => {
    setActiveAccordion(prev => prev === index ? -1 : index);
  };

  const handleNext = (e: React.MouseEvent, nextIndex: number) => {
    e.stopPropagation();
    e.preventDefault();
    setActiveAccordion(nextIndex);
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would POST to the backend
    alert('Patient record saved successfully!');
    setIsRegistering(false);
    setActiveAccordion(0);
    // Reset form could go here
  };

  if (!isRegistering) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Patient Registry</h2>
            <p className="text-sm text-slate-500">Manage and view patient records</p>
          </div>
          {(user.role === 'CHEW' || user.role === 'Clinician') && (
            <button 
              onClick={() => setIsRegistering(true)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm flex items-center gap-2"
            >
              <Users size={16} /> Register New Patient
            </button>
          )}
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-blue-500" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">Patient Database</h3>
          <p className="text-slate-500 max-w-md">
            The full patient registry module is currently being provisioned. 
            Click "Register New Patient" to access the structured data entry wizard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full max-w-5xl mx-auto">
      {/* Wizard Header */}
      <div className="p-6 border-b border-slate-200 bg-slate-50/50">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">New Patient Registration</h2>
            <p className="text-sm text-slate-500">Facility: {user.name.split('(')[1]?.replace(')', '') || 'Unknown Facility'}</p>
          </div>
          <button onClick={() => setIsRegistering(false)} className="text-slate-400 hover:text-slate-600 text-sm font-medium">
            Cancel Registration
          </button>
        </div>
      </div>

      {/* Accordion Form Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50">
        <form id="patient-form" onSubmit={submitForm} className="max-w-4xl mx-auto">
          
          <AccordionSection 
            title="Patient Identification" 
            stepNum={1}
            isOpen={activeAccordion === 0} 
            onToggle={() => toggleAccordion(0)}
            onNext={(e: any) => handleNext(e, 1)}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">First Name *</label>
                <input type="text" name="firstName" required value={formData.firstName} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Last Name *</label>
                <input type="text" name="lastName" required value={formData.lastName} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number *</label>
                <input type="tel" name="phone" required value={formData.phone} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Alternate Phone (Optional)</label>
                <input type="tel" name="altPhone" value={formData.altPhone} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">National ID (NIN) (Optional)</label>
                <input type="text" name="nin" value={formData.nin} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
            </div>
          </AccordionSection>

          <AccordionSection 
            title="Sociodemographic Data" 
            stepNum={2}
            isOpen={activeAccordion === 1} 
            onToggle={() => toggleAccordion(1)}
            onNext={(e: any) => handleNext(e, 2)}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Age (years) *</label>
                <input type="number" name="age" required min="0" max="120" value={formData.age} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Sex *</label>
                <select name="sex" required value={formData.sex} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option value="">Select...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Marital Status *</label>
                <select name="maritalStatus" required value={formData.maritalStatus} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option value="">Select...</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Widowed">Widowed</option>
                  <option value="Divorced">Divorced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Education Level *</label>
                <select name="education" required value={formData.education} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option value="">Select...</option>
                  <option value="None">None</option>
                  <option value="Primary">Primary</option>
                  <option value="Secondary">Secondary</option>
                  <option value="Tertiary">Tertiary</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Residence Type *</label>
                <select name="residence" required value={formData.residence} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option value="">Select...</option>
                  <option value="Urban">Urban</option>
                  <option value="Rural">Rural</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Occupation</label>
                <input type="text" name="occupation" value={formData.occupation} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
            </div>
          </AccordionSection>

          <AccordionSection 
            title="Anthropometric & Vitals Data" 
            stepNum={3}
            isOpen={activeAccordion === 2} 
            onToggle={() => toggleAccordion(2)}
            onNext={(e: any) => handleNext(e, 3)}
          >
            <div className="space-y-8">
              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Physical Measurements</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Weight (kg) *</label>
                    <input type="number" step="0.1" name="weight" required value={formData.weight} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Height (cm) *</label>
                    <input type="number" step="0.1" name="height" required value={formData.height} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                    <span className="text-xs text-slate-500 font-medium">Auto-calculated BMI</span>
                    <span className="text-xl font-bold text-slate-900">{calculations.bmi}</span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Waist Circ. (cm)</label>
                    <input type="number" step="0.1" name="waist" value={formData.waist} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Hip Circ. (cm)</label>
                    <input type="number" step="0.1" name="hip" value={formData.hip} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                    <span className="text-xs text-slate-500 font-medium">Waist-to-Hip Ratio</span>
                    <span className="text-xl font-bold text-slate-900">{calculations.whtr}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Vital Signs & Glycaemic Data</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Systolic BP (mmHg) *</label>
                    <input type="number" name="sysBP" required value={formData.sysBP} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Diastolic BP (mmHg) *</label>
                    <input type="number" name="diaBP" required value={formData.diaBP} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Pulse Rate (bpm) *</label>
                    <input type="number" name="pulse" required value={formData.pulse} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Fasting Blood Sugar *</label>
                    <div className="flex relative">
                      <input type="number" step="0.1" name="fbs" required value={formData.fbs} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 pr-16 focus:ring-2 focus:ring-emerald-500 outline-none" />
                      <span className="absolute right-3 top-3 text-xs text-slate-400">mg/dL</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Random Blood Sugar</label>
                    <div className="flex relative">
                      <input type="number" step="0.1" name="rbs" value={formData.rbs} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 pr-16 focus:ring-2 focus:ring-emerald-500 outline-none" />
                      <span className="absolute right-3 top-3 text-xs text-slate-400">mg/dL</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">HbA1c (%)</label>
                    <input type="number" step="0.1" name="hba1c" value={formData.hba1c} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  </div>
                </div>
              </div>
            </div>
          </AccordionSection>

          <AccordionSection 
            title="Clinical History & Symptoms" 
            stepNum={4}
            isOpen={activeAccordion === 3} 
            onToggle={() => toggleAccordion(3)}
            onNext={(e: any) => handleNext(e, 4)}
          >
            <div className="space-y-8">
              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Diagnoses & Events</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <span className="text-sm">Known Hypertension?</span>
                      <select name="knownHtn" value={formData.knownHtn} onChange={handleInputChange} className="border-slate-300 rounded-md text-sm">
                        <option>No</option><option>Yes</option>
                      </select>
                    </div>
                    {formData.knownHtn === 'Yes' && (
                      <input type="number" name="htnDuration" placeholder="Duration (years)" value={formData.htnDuration} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
                    )}
                    
                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <span className="text-sm">Known Diabetes?</span>
                      <select name="knownDm" value={formData.knownDm} onChange={handleInputChange} className="border-slate-300 rounded-md text-sm">
                        <option>No</option><option>Yes</option>
                      </select>
                    </div>
                    {formData.knownDm === 'Yes' && (
                      <input type="number" name="dmDuration" placeholder="Duration (years)" value={formData.dmDuration} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <span className="text-sm">History of Stroke?</span>
                      <select name="strokeHist" value={formData.strokeHist} onChange={handleInputChange} className="border-slate-300 rounded-md text-sm">
                        <option>No</option><option>Yes</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <span className="text-sm">History of Heart Disease?</span>
                      <select name="heartDiseaseHist" value={formData.heartDiseaseHist} onChange={handleInputChange} className="border-slate-300 rounded-md text-sm">
                        <option>No</option><option>Yes</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <span className="text-sm">Family Hist. of HTN/DM?</span>
                      <select name="familyHtn" value={formData.familyHtn} onChange={handleInputChange} className="border-slate-300 rounded-md text-sm">
                        <option>No</option><option>Yes</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Medication</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">On Antihypertensives?</label>
                    <select name="onHtnMeds" value={formData.onHtnMeds} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                      <option>No</option><option>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">On Diabetes Medication?</label>
                    <select name="onDmMeds" value={formData.onDmMeds} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                      <option>No</option><option>Yes</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Medication Adherence</label>
                    <select name="adherence" value={formData.adherence} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                      <option value="">Select...</option>
                      <option value="Good">Good</option>
                      <option value="Poor">Poor</option>
                      <option value="Unknown">Unknown</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Current Symptoms</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {['headache', 'dizziness', 'blurredVision', 'chestPain', 'fatigue', 'polyuria'].map(sym => (
                    <div key={sym} className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <span className="text-sm capitalize">{sym.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <select name={sym} value={(formData as any)[sym]} onChange={handleInputChange} className="border-slate-300 rounded-md text-sm py-1">
                        <option>No</option><option>Yes</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </AccordionSection>

          <AccordionSection 
            title="Lifestyle & Behavior" 
            stepNum={5}
            isOpen={activeAccordion === 4} 
            onToggle={() => toggleAccordion(4)}
            onNext={(e: any) => handleNext(e, 5)}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Smoking</label>
                <select name="smoking" value={formData.smoking} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option>Never</option><option>Former</option><option>Current</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Alcohol</label>
                <select name="alcohol" value={formData.alcohol} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option>None</option><option>Occasional</option><option>Regular</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Physical Activity</label>
                <select name="physicalActivity" value={formData.physicalActivity} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option>Low</option><option>Moderate</option><option>High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">High Salt Intake</label>
                <select name="highSalt" value={formData.highSalt} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option>No</option><option>Yes</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Fruit & Veg Intake</label>
                <select name="fruitVeg" value={formData.fruitVeg} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                  <option>Low</option><option>Adequate</option>
                </select>
              </div>
            </div>
          </AccordionSection>

          <AccordionSection 
            title="Follow-up, Planning & Insurance" 
            stepNum={6}
            isOpen={activeAccordion === 5} 
            onToggle={() => toggleAccordion(5)}
            onNext={(e: any) => handleNext(e, 6)}
          >
            <div className="space-y-8">
              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Follow-up & Care Plan</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Follow-up Required?</label>
                    <select name="followUpReq" value={formData.followUpReq} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                      <option>No</option><option>Yes</option>
                    </select>
                  </div>
                  {formData.followUpReq === 'Yes' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Follow-up Date</label>
                        <input type="date" name="followUpDate" value={formData.followUpDate} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Follow-up Type</label>
                        <select name="followUpType" value={formData.followUpType} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                          <option value="">Select...</option>
                          <option value="Facility visit">Facility visit</option>
                          <option value="Home visit">Home visit</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Referral Actions</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Referral Required?</label>
                    <select name="referralReq" value={formData.referralReq} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                      <option>No</option><option>Yes</option>
                    </select>
                  </div>
                  {formData.referralReq === 'Yes' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Referral Facility</label>
                        <select name="referralFacility" value={formData.referralFacility} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                          <option value="">Select General Hospital...</option>
                          <option value="GH Funtua">GH Funtua</option>
                          <option value="GH Daura">GH Daura</option>
                          <option value="Katsina General Hospital">Katsina General Hospital</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Referral</label>
                        <input type="text" name="referralReason" value={formData.referralReason} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="e.g., Uncontrolled hypertension, suspected stroke..." />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-4 pb-2 border-b">Insurance Coverage</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Insurance Status</label>
                    <select name="insuranceStatus" value={formData.insuranceStatus} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                      <option>Not enrolled</option><option>Enrolled</option>
                    </select>
                  </div>
                  {formData.insuranceStatus === 'Enrolled' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Scheme</label>
                        <select name="insuranceScheme" value={formData.insuranceScheme} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none bg-white">
                          <option value="">Select...</option>
                          <option value="KATSCHMA">KATSCHMA</option>
                          <option value="NHIA">NHIA</option>
                          <option value="BHCPF">BHCPF</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Enrollment Date</label>
                        <input type="date" name="enrollmentDate" value={formData.enrollmentDate} onChange={handleInputChange} className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none" />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </AccordionSection>

          <AccordionSection 
            title="Classification & Review" 
            stepNum={7}
            isOpen={activeAccordion === 6} 
            onToggle={() => toggleAccordion(6)}
            isLast={true}
          >
            <div className="space-y-6">
              <p className="text-sm text-slate-500 mb-6">These risk classifications are automatically derived from the clinical measurements and history provided in previous steps.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`p-6 rounded-xl border ${calculations.bpCategory.includes('Hypertension') ? 'bg-red-50 border-red-200' : calculations.bpCategory === 'Elevated' ? 'bg-orange-50 border-orange-200' : 'bg-emerald-50 border-emerald-200'}`}>
                  <h4 className="text-sm font-medium text-slate-600 mb-2">Blood Pressure Category</h4>
                  <p className={`text-2xl font-bold ${calculations.bpCategory.includes('Hypertension') ? 'text-red-700' : calculations.bpCategory === 'Elevated' ? 'text-orange-700' : 'text-emerald-700'}`}>
                    {calculations.bpCategory}
                  </p>
                  <p className="text-xs mt-2 text-slate-500">Based on {formData.sysBP || '--'}/{formData.diaBP || '--'} mmHg</p>
                </div>

                <div className={`p-6 rounded-xl border ${calculations.glucoseCategory === 'Diabetes' ? 'bg-red-50 border-red-200' : calculations.glucoseCategory === 'Prediabetes' ? 'bg-orange-50 border-orange-200' : 'bg-emerald-50 border-emerald-200'}`}>
                  <h4 className="text-sm font-medium text-slate-600 mb-2">Glucose Category</h4>
                  <p className={`text-2xl font-bold ${calculations.glucoseCategory === 'Diabetes' ? 'text-red-700' : calculations.glucoseCategory === 'Prediabetes' ? 'text-orange-700' : 'text-emerald-700'}`}>
                    {calculations.glucoseCategory}
                  </p>
                  <p className="text-xs mt-2 text-slate-500">Based on FBS: {formData.fbs || '--'} mg/dL</p>
                </div>

                <div className={`p-6 rounded-xl border ${calculations.riskLevel === 'High' ? 'bg-red-600 border-red-700 text-white' : calculations.riskLevel === 'Moderate' ? 'bg-orange-500 border-orange-600 text-white' : 'bg-emerald-500 border-emerald-600 text-white'}`}>
                  <h4 className="text-sm font-medium text-white/80 mb-2 flex items-center gap-2">
                    <AlertTriangle size={16} /> Overall Risk Level
                  </h4>
                  <p className="text-3xl font-bold">
                    {calculations.riskLevel} Risk
                  </p>
                  <p className="text-xs mt-2 text-white/70">AI-ready composite score</p>
                </div>
              </div>

              <div className="mt-8 bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-emerald-900 mb-2">Ready to Submit</h3>
                <p className="text-emerald-700 max-w-md mx-auto mb-6">
                  Please review the patient data. Upon submission, this record will be synced to the central database and available for longitudinal tracking and AI predictive modeling.
                </p>
                
                <button 
                  type="submit"
                  className="bg-emerald-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-emerald-700 transition-colors inline-flex items-center gap-2 shadow-md w-full md:w-auto"
                >
                  <Save size={20} /> Save New Patient Record
                </button>
              </div>
            </div>
          </AccordionSection>

        </form>
      </div>
    </div>
  );
}
