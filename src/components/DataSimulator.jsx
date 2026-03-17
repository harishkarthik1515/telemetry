import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';

const DataSimulator = () => {
  const [status, setStatus] = useState('idle'); // idle, sending, success, error
  const [errorMessage, setErrorMessage] = useState('');

  const sendMockData = async () => {
    setStatus('sending');
    setErrorMessage('');
    
    // The exact JSON payload requested by the user
    // Adding serverTimestamp for the actual database insert time to ensure our queries work well
    const payload = {
      vehicle_id: "EV-9999",
      user_id: "USR-12345",
      lat: 37.7749 + (Math.random() - 0.5) * 0.01, // Slight randomization for effect
      lng: -122.4194 + (Math.random() - 0.5) * 0.01,
      battery_pct: parseFloat((Math.random() * 20 + 20).toFixed(1)), // 20-40%
      timestamp: new Date().toISOString(), // Use current time instead of a fixed 2026 date to see it update
      db_timestamp: serverTimestamp() // Used for ordering in the query
    };

    try {
      await addDoc(collection(db, 'telemetry'), payload);
      setStatus('success');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (error) {
      console.error("Error adding document: ", error);
      setStatus('error');
      setErrorMessage(error.message);
    }
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md rounded-2xl p-6 border border-slate-800/80 mt-6 relative overflow-hidden group">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-1000"></div>
      
      <div className="relative">
        <h3 className="text-lg font-medium text-slate-200 mb-2 flex items-center gap-2">
          <Send className="w-5 h-5 text-blue-400" />
          Data Simulator
        </h3>
        <p className="text-sm text-slate-400 mb-6">
          Manually dispatch a mock JSON telemetry payload to the Firebase backend.
        </p>

        <button
          onClick={sendMockData}
          disabled={status === 'sending'}
          className="w-full relative py-3 px-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2 overflow-hidden shadow-[0_0_20px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.4)]"
        >
          {status === 'sending' && (
            <span className="absolute inset-0 bg-blue-500/20 translate-x-[-100%] animate-[shimmer_1.5s_infinite] loading-shimmer"></span>
          )}
          
          {status === 'idle' && <span>Dispatch Telemetry Payload</span>}
          {status === 'sending' && <span>Transmitting...</span>}
          {status === 'success' && (
            <>
              <CheckCircle className="w-5 h-5 text-emerald-300" />
              <span className="text-emerald-100">Transmitted Successfully</span>
            </>
          )}
          {status === 'error' && (
            <>
              <AlertCircle className="w-5 h-5 text-rose-300" />
              <span className="text-rose-100">Transmission Failed</span>
            </>
          )}
        </button>

        {status === 'error' && (
          <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-sm">
            {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default DataSimulator;
