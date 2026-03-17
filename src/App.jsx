import React from 'react';
import TelemetryDashboard from './components/TelemetryDashboard';
import DataSimulator from './components/DataSimulator';
import { ShieldAlert } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-4 selection:bg-blue-500/30">
      
      {/* Background ambient light */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="max-w-4xl w-full z-10 relative flex flex-col gap-6">
        
        <header className="flex items-center justify-between px-2 mb-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-1 flex items-center gap-3">
              <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                VoltQ
              </span>
              <span className="text-slate-200">Telemetry</span>
            </h1>
            <p className="text-sm text-slate-500">Live vehicle metrics monitoring and diagnostics</p>
          </div>
          
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded-full text-rose-400 text-xs font-semibold tracking-wider uppercase">
            <ShieldAlert className="w-3.5 h-3.5" />
            Classified Access
          </div>
        </header>

        <TelemetryDashboard />
        
        <div className="w-full max-w-md mx-auto xl:absolute xl:top-0 xl:-right-[420px] xl:w-[380px] xl:max-w-none xl:mt-24 transition-all">
           <DataSimulator />
        </div>
      </div>
    </div>
  );
}

export default App;
