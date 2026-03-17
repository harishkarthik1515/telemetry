import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Battery, MapPin, Clock, Activity, Car, User, History } from 'lucide-react';
import { format } from 'date-fns';

const TelemetryDashboard = () => {
  const [telemetry, setTelemetry] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const fetchAllData = async () => {
    try {
      // Removing orderBy('timestamp', 'desc') because Firestore groups different
      // datatypes (strings vs actual timestamps) instead of mixing them linearly.
      const q = query(
        collection(db, 'telemetry'),
        limit(200) // Increase lit slightly to fetch both new timestamps and old strings
      );
      
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const records = [];
        querySnapshot.forEach(doc => {
           records.push({ id: doc.id, ...doc.data() });
        });
        
        // Sort manually by standardizing all timestamp formats (descending: newest first)
        records.sort((a, b) => {
          const getTime = (ts) => {
            if (!ts) return 0;
            // If it's a Firestore Timestamp object with toDate()
            if (ts?.toDate) return ts.toDate().getTime();
            // If it's a custom object with timestampValue (like what we sent via Postman)
            if (ts?.timestampValue) return new Date(ts.timestampValue).getTime();
            // If it's a plain string
            const parsedDate = new Date(ts).getTime();
            return isNaN(parsedDate) ? 0 : parsedDate;
          };
          return getTime(b.timestamp) - getTime(a.timestamp);
        });

        // Still display the top 100 max
        const topRecords = records.slice(0, 100);
        
        setTelemetry(topRecords[0]);
        setHistoryList(topRecords);
      }
    } catch (error) {
      console.error("Error fetching telemetry data:", error);
    } finally {
      setLoading(false);
      setLastRefreshed(new Date());
    }
  };

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 3000);
    return () => clearInterval(interval);
  }, []);

  const formatTimestamp = (ts) => {
    if (!ts) return "Unknown";
    if (typeof ts === 'string') {
      try {
        return format(new Date(ts), 'MMM dd, yyyy HH:mm:ss');
      } catch (e) {
        return ts;
      }
    } else if (ts?.toDate) {
      return format(ts.toDate(), 'MMM dd, yyyy HH:mm:ss');
    }
    return "Unknown";
  };

  if (loading && !telemetry) {
    return (
      <div className="flex items-center justify-center p-12 bg-slate-900 rounded-2xl border border-slate-800 animate-pulse-slow">
        <div className="text-slate-400 font-medium tracking-wider uppercase text-sm flex items-center gap-3">
          <Activity className="w-5 h-5 animate-spin" />
          Initializing Communication Link...
        </div>
      </div>
    );
  }

  if (!telemetry) {
    return (
      <div className="p-12 text-center bg-slate-900/50 rounded-2xl border border-slate-800/80 backdrop-blur-sm">
        <Car className="w-12 h-12 mx-auto mb-4 text-slate-600" />
        <h3 className="text-xl font-semibold text-slate-300 mb-2">No Signal Detected</h3>
        <p className="text-slate-500">Waiting for live payload telemetry.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Latest Data Card */}
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 shadow-2xl rounded-3xl overflow-hidden relative group transition-all duration-500 hover:border-blue-500/30">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>

        <div className="p-8 pb-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
              <Car className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">
                {telemetry.vehicle_id || 'Unknown ID'}
              </h2>
              <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                <span className="flex items-center gap-1.5 bg-slate-800/50 px-2 py-0.5 rounded-full border border-slate-700/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Live Connection
                </span>
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-xs uppercase tracking-widest text-slate-500 mb-1 font-medium">Last Synced</div>
            <div className="text-sm text-slate-300 font-mono bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              {format(lastRefreshed, 'HH:mm:ss')}
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800/30 rounded-2xl p-5 border border-slate-700/30 flex items-start gap-4">
            <div className="bg-slate-800 rounded-xl p-2.5">
              <User className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Operator</div>
              <div className="font-medium text-slate-200">{telemetry.user_id || 'N/A'}</div>
            </div>
          </div>

          <div className="bg-slate-800/30 rounded-2xl p-5 border border-slate-700/30 flex items-start gap-4 relative overflow-hidden group/battery">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover/battery:opacity-100 transition-opacity"></div>
            <div className="bg-slate-800 rounded-xl p-2.5 z-10">
              <Battery className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="z-10 w-full">
              <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Power Level</div>
              <div className="flex items-end gap-2 group-hover/battery:scale-105 transition-transform origin-bottom-left">
                <span className="text-3xl font-light text-slate-100 leading-none">{telemetry.battery_pct ?? '--'}</span>
                <span className="text-sm font-medium text-emerald-400 mb-0.5">%</span>
              </div>
              <div className="mt-3 h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r from-emerald-500 to-emerald-300"
                  style={{ width: `${telemetry.battery_pct || 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/30 rounded-2xl p-5 border border-slate-700/30 flex items-start gap-4 col-span-1 md:col-span-2 relative overflow-hidden">
            <div className="bg-slate-800 rounded-xl p-2.5 z-10">
              <MapPin className="w-5 h-5 text-rose-400" />
            </div>
            <div className="z-10 w-full">
              <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Coordinates</div>
              <div className="flex flex-col md:flex-row gap-4 mt-2">
                <div className="flex-1 bg-slate-900/80 rounded-xl p-3 border border-slate-700/50 flex flex-col">
                  <span className="text-[10px] text-slate-500 font-mono tracking-widest mb-1">LAT</span>
                  <span className="font-mono text-lg text-slate-200">{telemetry.lat ?? 'N/A'}</span>
                </div>
                <div className="flex-1 bg-slate-900/80 rounded-xl p-3 border border-slate-700/50 flex flex-col">
                  <span className="text-[10px] text-slate-500 font-mono tracking-widest mb-1">LNG</span>
                  <span className="font-mono text-lg text-slate-200">{telemetry.lng ?? 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-span-1 md:col-span-2 pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/50 mt-2">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" />
              <span>Payload Timestamp</span>
            </div>
            <span className="font-mono bg-slate-800/50 px-2 py-1 rounded text-slate-400">
              {formatTimestamp(telemetry.timestamp)}
            </span>
          </div>
        </div>
      </div>

      {/* History Log */}
      <div className="bg-slate-900/50 backdrop-blur-md rounded-2xl border border-slate-800/80 overflow-hidden mt-8">
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-800/20">
          <h3 className="text-lg font-medium text-slate-200 flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            Telemetry History Log
          </h3>
          <span className="text-xs text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
            {historyList.length} records
          </span>
        </div>
        
        <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-900/95 backdrop-blur z-10 text-xs uppercase text-slate-500 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4 font-medium">Timestamp</th>
                <th className="px-6 py-4 font-medium">Vehicle ID</th>
                <th className="px-6 py-4 font-medium">Battery</th>
                <th className="px-6 py-4 font-medium">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {historyList.map((record, index) => (
                <tr key={record.id} className="hover:bg-slate-800/30 transition-colors text-sm text-slate-300">
                  <td className="px-6 py-4 font-mono text-slate-400">
                    <div className="flex items-center gap-2">
                      {index === 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>}
                      {formatTimestamp(record.timestamp)}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium">{record.vehicle_id}</td>
                  <td className="px-6 py-4 text-emerald-400 font-mono">{record.battery_pct}%</td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">
                    {record.lat?.toFixed(4)}, {record.lng?.toFixed(4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TelemetryDashboard;
