import { Activity } from 'lucide-react';
import { UserContext } from '../App';

export function EncountersPage({ user }: { user: UserContext }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Clinical Encounters</h2>
          <p className="text-sm text-gray-500">Screenings, vitals, and follow-up visits</p>
        </div>
        {(user.role === 'CHEW' || user.role === 'Clinician') && (
          <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
            + Log Encounter
          </button>
        )}
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
          <Activity className="w-8 h-8 text-emerald-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Encounter Logs</h3>
        <p className="text-gray-500 max-w-md">
          The clinical encounter module is being configured. 
          This section will allow you to view and log BP, Glucose, and HbA1c readings.
        </p>
      </div>
    </div>
  );
}
