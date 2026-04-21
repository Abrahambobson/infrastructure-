"use client";

import { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  AlertTriangle, CheckCircle, Activity, Battery, Zap, Database, 
  MapPin, ShieldCheck, RefreshCw, Layers, DollarSign, Droplets, Wind
} from 'lucide-react';
import { io } from 'socket.io-client';

// Mock data for initial UI
const initialAssets = [
  { id: 'B001', name: 'Freetown Bridge', type: 'bridge', status: 'safe', riskScore: 12, lastMaint: '2025-12-10' },
  { id: 'D001', name: 'Bumbuna Dam', type: 'dam', status: 'warning', riskScore: 65, lastMaint: '2024-05-15' },
  { id: 'R001', name: 'Peninsula Road', type: 'road', status: 'safe', riskScore: 5, lastMaint: '2026-01-20' }
];

const sensorHistory = [
  { time: '10:00', vibration: 45, level: 30, stress: 20 },
  { time: '10:05', vibration: 50, level: 32, stress: 22 },
  { time: '10:10', vibration: 85, level: 35, stress: 45 },
  { time: '10:15', vibration: 60, level: 40, stress: 35 },
  { time: '10:20', vibration: 55, level: 38, stress: 30 },
];

const energyData = [
  { time: '06:00', generation: 20, storage: 80, consumption: 40 },
  { time: '09:00', generation: 60, storage: 90, consumption: 45 },
  { time: '12:00', generation: 95, storage: 100, consumption: 55 },
  { time: '15:00', generation: 75, storage: 95, consumption: 60 },
  { time: '18:00', generation: 30, storage: 85, consumption: 70 },
];

const projectsData = [
  { id: 1, name: 'Bumbuna Maintenance', budget: 500000, disbursed: 200000, donor: 'World Bank', status: 'In Progress' },
  { id: 2, name: 'Freetown Bridge Upgrade', budget: 1200000, disbursed: 1200000, donor: 'AfDB', status: 'Completed' },
  { id: 3, name: 'Coastal Road Resilience', budget: 850000, disbursed: 150000, donor: 'UK Aid', status: 'Planning' },
];

export default function Dashboard() {
  const [assets, setAssets] = useState(initialAssets);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [blockchainLogs, setBlockchainLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [simulationMode, setSimulationMode] = useState(null);

  useEffect(() => {
    // Connect to backend via socket.io
    const socket = io('http://localhost:5000');
    
    socket.on('sensor-update', (data) => {
      console.log('Real-time update:', data);
      setAssets(prev => prev.map(a => 
        a.id === data.assetId ? { ...a, status: data.status, riskScore: data.riskScore } : a
      ));
    });

    return () => { socket.disconnect(); };
  }, []);

  const fetchBlockchainLogs = async () => {
    setLoading(true);
    try {
        const response = await fetch('http://localhost:5000/api/infrastructure/blockchain-logs');
        const data = await response.json();
        setBlockchainLogs(data);
    } catch (e) {
        console.error('Failed to fetch logs');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      {/* Navigation */}
      <nav className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-500 p-1.5 rounded-lg shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tighter uppercase">Infra<span className="text-emerald-500">Resilient</span></h1>
          </div>
          <div className="hidden md:flex space-x-1 bg-slate-800/50 p-1 rounded-xl border border-slate-700/50">
            {['dashboard', 'alerts', 'simulation', 'energy', 'funding', 'blockchain'].map(tab => (
              <button 
                key={tab} 
                onClick={() => { setActiveTab(tab); if(tab === 'blockchain') fetchBlockchainLogs(); }}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 ${activeTab === tab ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-700/50'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header>
              <h2 className="text-3xl font-black text-white">System Overview</h2>
              <p className="text-slate-400 mt-1">Real-time health monitoring of Sierra Leone's critical infrastructure.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Assets" value="24" icon={<Layers className="w-5 h-5" />} trend="+2 this month" color="blue" />
              <StatCard title="Safe Assets" value="18" icon={<CheckCircle className="w-5 h-5" />} trend="75% optimal" color="emerald" />
              <StatCard title="Warnings" value="4" icon={<AlertTriangle className="w-5 h-5" />} trend="Requires review" color="amber" />
              <StatCard title="Critical Risk" value="2" icon={<Activity className="w-5 h-5" />} trend="Action required" color="rose" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-emerald-500" /> Infrastructure Health
                    </h3>
                    <div className="flex gap-2">
                      <button className="text-[10px] font-bold uppercase bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-700 transition-colors">Export CSV</button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-950 text-[10px] uppercase text-slate-500 font-black tracking-widest">
                        <tr>
                          <th className="p-6">Asset</th>
                          <th className="p-6">Status</th>
                          <th className="p-6">Risk Index</th>
                          <th className="p-6">Last Audit</th>
                          <th className="p-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {assets.map(asset => (
                          <tr key={asset.id} className="group hover:bg-emerald-500/[0.02] transition-colors">
                            <td className="p-6">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-emerald-500 group-hover:scale-110 transition-transform">
                                  {asset.id[0]}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-200">{asset.name}</p>
                                  <p className="text-xs text-slate-500 uppercase font-mono tracking-tighter">{asset.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-6">
                              <StatusBadge status={asset.status} />
                            </td>
                            <td className="p-6">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 bg-slate-800 rounded-full h-1.5 max-w-[120px] overflow-hidden">
                                  <div 
                                    className={`h-full transition-all duration-1000 ${asset.riskScore > 80 ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : asset.riskScore > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                                    style={{ width: `${asset.riskScore}%` }}
                                  />
                                </div>
                                <span className="text-xs font-mono font-bold text-slate-400">{asset.riskScore}%</span>
                              </div>
                            </td>
                            <td className="p-6 text-xs text-slate-500 font-medium">{asset.lastMaint}</td>
                            <td className="p-6 text-right">
                              <button className="px-4 py-2 bg-slate-800 hover:bg-emerald-500 hover:text-white rounded-xl text-xs font-bold transition-all duration-200 border border-slate-700">View</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <ChartCard title="Risk Trend Analysis">
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={sensorHistory}>
                      <defs>
                        <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                      <YAxis stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                        itemStyle={{ color: '#10b981' }}
                      />
                      <Area type="monotone" dataKey="stress" stroke="#10b981" fillOpacity={1} fill="url(#colorRisk)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>

                <div className="bg-emerald-500 rounded-3xl p-6 text-white relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:scale-125 transition-transform duration-500">
                    <ShieldCheck className="w-24 h-24" />
                  </div>
                  <h4 className="font-black text-xl leading-tight">Blockchain Verified</h4>
                  <p className="text-emerald-100 text-sm mt-2 opacity-90">All critical data points are hashed and stored on-chain for tamper-proof auditing.</p>
                  <button className="mt-6 bg-white text-emerald-600 px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-50 transition-colors shadow-lg shadow-emerald-700/20">Check Audit Trail</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ALERTS TAB */}
        {activeTab === 'alerts' && (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
            <header className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-black text-white">Active Alerts</h2>
                <p className="text-slate-400 mt-1">Real-time anomaly detection and risk predictions.</p>
              </div>
              <div className="flex gap-2">
                <button className="bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold border border-slate-700">Filter: All</button>
                <button className="bg-rose-500/10 text-rose-500 px-4 py-2 rounded-xl text-xs font-bold border border-rose-500/20">Clear History</button>
              </div>
            </header>

            <div className="space-y-4">
              {[
                { asset: 'Bumbuna Dam', type: 'High Risk', desc: 'Water levels exceeded safety threshold (92m). AI predicts overflow risk in 48h.', severity: 'critical', time: '2 mins ago' },
                { asset: 'Freetown Bridge', type: 'Maintenance', desc: 'Quarterly stress test required for suspension cables.', severity: 'warning', time: '4 hours ago' },
                { asset: 'Peninsula Road', type: 'Anomaly', desc: 'Unusual vibration detected at sector 4B during peak traffic.', severity: 'low', time: '1 day ago' },
              ].map((alert, i) => (
                <div key={i} className={`p-6 rounded-3xl border flex items-start justify-between transition-all hover:scale-[1.01] ${
                  alert.severity === 'critical' ? 'bg-rose-500/5 border-rose-500/20' : 
                  alert.severity === 'warning' ? 'bg-amber-500/5 border-amber-500/20' : 'bg-blue-500/5 border-blue-500/20'
                }`}>
                  <div className="flex gap-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                      alert.severity === 'critical' ? 'bg-rose-500 shadow-rose-500/20' : 
                      alert.severity === 'warning' ? 'bg-amber-500 shadow-amber-500/20' : 'bg-blue-500 shadow-blue-500/20'
                    }`}>
                      <AlertTriangle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-lg">{alert.asset}</h4>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${
                          alert.severity === 'critical' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 
                          alert.severity === 'warning' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}>{alert.type}</span>
                      </div>
                      <p className="text-slate-400 mt-2 text-sm leading-relaxed max-w-2xl">{alert.desc}</p>
                      <p className="text-[10px] font-bold text-slate-500 mt-3 uppercase tracking-widest">{alert.time}</p>
                    </div>
                  </div>
                  <button className="bg-slate-800 hover:bg-slate-700 p-2 rounded-xl border border-slate-700 transition-colors">
                    <CheckCircle className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SIMULATION TAB */}
        {activeTab === 'simulation' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header>
              <h2 className="text-3xl font-black text-white">Digital Twin Simulations</h2>
              <p className="text-slate-400 mt-1">Stress-test infrastructure against extreme climate scenarios.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-1 space-y-4">
                <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-6">
                  <h4 className="font-bold text-sm uppercase tracking-widest text-slate-500">Control Panel</h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400">Select Asset</label>
                      <select className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 ring-emerald-500/50 outline-none">
                        <option>Bumbuna Dam</option>
                        <option>Freetown Bridge</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400">Climate Scenario</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => setSimulationMode('flood')}
                          className={`p-3 rounded-xl border text-[10px] font-black uppercase flex flex-col items-center gap-2 transition-all ${simulationMode === 'flood' ? 'bg-blue-500 border-blue-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                        >
                          <Droplets className="w-4 h-4" /> Flood
                        </button>
                        <button 
                          onClick={() => setSimulationMode('heat')}
                          className={`p-3 rounded-xl border text-[10px] font-black uppercase flex flex-col items-center gap-2 transition-all ${simulationMode === 'heat' ? 'bg-rose-500 border-rose-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                        >
                          <Zap className="w-4 h-4" /> Heatwave
                        </button>
                      </div>
                    </div>
                  </div>
                  <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all">Run Simulation</button>
                </div>
              </div>

              <div className="lg:col-span-3">
                <div className="bg-slate-900 rounded-3xl border border-slate-800 h-[500px] relative overflow-hidden flex items-center justify-center group">
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=1200')] bg-cover opacity-20 grayscale transition-all group-hover:grayscale-0 group-hover:scale-105 duration-1000"></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                  
                  {simulationMode ? (
                    <div className="relative z-10 text-center space-y-6 animate-in zoom-in-95 duration-500">
                      <div className="flex justify-center gap-4">
                        <div className="p-4 bg-slate-900/80 backdrop-blur rounded-2xl border border-slate-700">
                          <p className="text-[10px] font-black text-slate-500 uppercase">Current Stress</p>
                          <p className="text-2xl font-black text-emerald-500">12%</p>
                        </div>
                        <div className="p-4 bg-slate-900/80 backdrop-blur rounded-2xl border border-slate-700">
                          <p className="text-[10px] font-black text-slate-500 uppercase">Simulated Stress</p>
                          <p className={`text-2xl font-black ${simulationMode === 'flood' ? 'text-blue-500' : 'text-rose-500'}`}>84%</p>
                        </div>
                      </div>
                      <div className="p-8 bg-slate-900/80 backdrop-blur rounded-3xl border border-slate-700 max-w-md">
                        <h4 className="font-bold text-xl">Simulation Result</h4>
                        <p className="text-slate-400 text-sm mt-2">Critical failure predicted at spillway gate 3. Reinforcement recommended before peak rainy season.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="relative z-10 text-center space-y-4">
                      <Activity className="w-16 h-16 text-slate-700 mx-auto animate-pulse" />
                      <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Awaiting Simulation Parameters</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ENERGY TAB */}
        {activeTab === 'energy' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header>
              <h2 className="text-3xl font-black text-white">Microgrid Monitoring</h2>
              <p className="text-slate-400 mt-1">Sustainable energy management for infrastructure resilience.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="Solar Generation" value="142 kW" icon={<Zap className="w-5 h-5" />} trend="Peak efficiency" color="amber" />
              <StatCard title="Battery Storage" value="88%" icon={<Battery className="w-5 h-5" />} trend="12h backup ready" color="emerald" />
              <StatCard title="Grid Load" value="64 kW" icon={<Activity className="w-5 h-5" />} trend="Stable" color="blue" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <ChartCard title="Energy Production vs Consumption">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={energyData}>
                    <defs>
                      <linearGradient id="colorGen" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorCons" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                    <Legend iconType="circle" />
                    <Area type="monotone" dataKey="generation" stroke="#f59e0b" fill="url(#colorGen)" strokeWidth={3} name="Production (kW)" />
                    <Area type="monotone" dataKey="consumption" stroke="#3b82f6" fill="url(#colorCons)" strokeWidth={3} name="Consumption (kW)" />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              <div className="bg-slate-900 rounded-3xl border border-slate-800 p-8 space-y-6">
                <h3 className="font-bold text-lg">Power Distribution Health</h3>
                <div className="space-y-6">
                  {[
                    { label: 'Bumbuna Dam Control', status: 'Optimal', value: 98 },
                    { label: 'Emergency Lighting (Bridge)', status: 'Low Charge', value: 42 },
                    { label: 'IoT Sensor Network', status: 'Optimal', value: 100 },
                  ].map((item, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between items-end">
                        <p className="text-sm font-bold text-slate-300">{item.label}</p>
                        <p className={`text-[10px] font-black uppercase ${item.value < 50 ? 'text-rose-500' : 'text-emerald-500'}`}>{item.status}</p>
                      </div>
                      <div className="bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${item.value < 50 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FUNDING TAB */}
        {activeTab === 'funding' && (
          <div className="space-y-8 animate-in slide-in-from-left-4 duration-500">
            <header>
              <h2 className="text-3xl font-black text-white">Project Funding</h2>
              <p className="text-slate-400 mt-1">Blockchain-based transparent tracking of donor funds and milestones.</p>
            </header>

            <div className="grid grid-cols-1 gap-6">
              {projectsData.map((project, i) => (
                <div key={i} className="bg-slate-900 rounded-3xl border border-slate-800 p-8 hover:border-emerald-500/30 transition-all group">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div className="space-y-4 max-w-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                          <DollarSign className="w-6 h-6 text-emerald-500" />
                        </div>
                        <div>
                          <h4 className="font-bold text-xl group-hover:text-emerald-400 transition-colors">{project.name}</h4>
                          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Donor: {project.donor}</p>
                        </div>
                      </div>
                      <p className="text-slate-400 text-sm leading-relaxed">Milestone-based disbursement system ensured by smart contracts. Funds are only released upon verified engineering completion.</p>
                    </div>

                    <div className="flex flex-wrap gap-8 items-center">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Total Budget</p>
                        <p className="text-2xl font-black">${project.budget.toLocaleString()}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Disbursed</p>
                        <p className="text-2xl font-black text-emerald-500">${project.disbursed.toLocaleString()}</p>
                      </div>
                      <div className="w-px h-12 bg-slate-800 hidden lg:block"></div>
                      <div className="flex flex-col items-center gap-2">
                        <div className="relative w-16 h-16 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-800" />
                            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" 
                              strokeDasharray={175} 
                              strokeDashoffset={175 - (175 * (project.disbursed / project.budget))} 
                              className="text-emerald-500 transition-all duration-1000" />
                          </svg>
                          <span className="absolute text-[10px] font-black">{Math.round((project.disbursed / project.budget) * 100)}%</span>
                        </div>
                        <p className="text-[10px] font-black text-slate-500 uppercase">Progress</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BLOCKCHAIN TAB */}
        {activeTab === 'blockchain' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-end">
              <div>
                <h2 className="text-3xl font-black text-white">Immutable Audit Trail</h2>
                <p className="text-slate-400 mt-1">Verification of all critical infrastructure events recorded on-chain.</p>
              </div>
              <button 
                onClick={fetchBlockchainLogs} 
                disabled={loading}
                className="bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Sync with Mainnet
              </button>
            </header>

            <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
              <div className="p-8 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                    <Database className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Transaction History</h4>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Network: Polygon POS</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Nodes Synchronized</span>
                </div>
              </div>

              <div className="divide-y divide-slate-800/50">
                {blockchainLogs.length === 0 ? (
                  <div className="p-20 text-center space-y-4">
                    <Activity className="w-12 h-12 text-slate-800 mx-auto" />
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No on-chain records found</p>
                  </div>
                ) : (
                  blockchainLogs.map((log, idx) => (
                    <div key={idx} className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-slate-800/30 transition-all group">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-emerald-500 text-xs font-black bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 tracking-tighter">{log.assetId}</span>
                          <span className="bg-slate-800 text-[10px] px-3 py-1 rounded-lg text-slate-300 font-black uppercase tracking-widest border border-slate-700">{log.eventType}</span>
                        </div>
                        <p className="text-slate-200 font-medium leading-relaxed">{log.description}</p>
                        <div className="flex flex-wrap items-center gap-6">
                          <div className="flex items-center gap-2">
                            <Activity className="w-3 h-3 text-slate-500" />
                            <span className="text-[10px] font-bold text-slate-500 uppercase">{new Date(log.timestamp * 1000).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-3 h-3 text-emerald-500" />
                            <span className="text-[10px] font-mono text-slate-500 truncate max-w-[200px] group-hover:text-emerald-500 transition-colors">TX: {log.dataHash}</span>
                          </div>
                        </div>
                      </div>
                      <button className="self-start md:self-center px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-700 transition-all active:scale-95">View on Explorer</button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto p-8 border-t border-slate-900 mt-20 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          <p className="text-xs font-bold uppercase tracking-widest">Sierra Leone Infrastructure Resilience Platform</p>
        </div>
        <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest">
          <a href="#" className="hover:text-emerald-500 transition-colors">Privacy</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">Audit Policy</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">API Docs</a>
        </div>
      </footer>
    </div>
  );
}

function StatCard({ title, value, icon, trend, color }) {
  const colors = {
    blue: 'text-blue-500 bg-blue-500/10 border-blue-500/20 shadow-blue-500/10',
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/10',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-amber-500/10',
    rose: 'text-rose-500 bg-rose-500/10 border-rose-500/20 shadow-rose-500/10',
  };
  
  return (
    <div className={`bg-slate-900 border p-6 rounded-3xl transition-all hover:scale-105 duration-300 shadow-xl ${colors[color]}`}>
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase tracking-widest opacity-70">{title}</p>
          <h3 className="text-3xl font-black tracking-tighter text-white">{value}</h3>
          <p className="text-[10px] font-bold opacity-60 flex items-center gap-1">
            <Activity className="w-3 h-3" /> {trend}
          </p>
        </div>
        <div className={`p-3 rounded-2xl ${colors[color]} border-0`}>{icon}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    safe: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };
  return (
    <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-lg border tracking-widest ${styles[status]}`}>
      {status}
    </span>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
      <h3 className="text-[10px] font-black mb-8 text-slate-500 uppercase tracking-[0.2em]">{title}</h3>
      {children}
    </div>
  );
}
