
import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import { CaloriesChart, DurationChart } from './components/Charts';
import { ActivityType, Workout, Meal, DailyStats, ConnectedDevice, UserProfile, SleepSession, Notification } from './types';
import { analyzeMealImage, analyzeMealText, generateWorkoutPlan, getAICoachResponse, generateDailyInsight } from './services/geminiService';
import { Plus, Camera, Check, Flame, Timer, Footprints, Droplets, Send, ArrowRight, Loader2, Utensils, Bot, Activity, Watch, Smartphone, Link, ChevronRight, X, CheckCircle2, Bluetooth, Search, Battery, RefreshCw, Signal, Moon, Bell, Sparkles, TrendingUp, Calendar, Dumbbell, Bike, Waves, Zap, Lock, Fingerprint, ScanFace, ShieldCheck, LogOut, GlassWater, Ruler, Scale, User as UserIcon, Heart, CircleDashed } from 'lucide-react';

// --- Theme Constants ---
const APP_BG = "bg-slate-950";
const GLASS_PANEL = "bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-2xl";
const ACCENT_GRADIENT = "bg-gradient-to-r from-emerald-500 to-cyan-500";

// --- Helper Components ---

const NotificationSystem: React.FC<{ notifications: Notification[]; remove: (id: string) => void }> = ({ notifications, remove }) => {
    return (
        <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-xs pointer-events-none">
            {notifications.map(n => (
                <div 
                    key={n.id} 
                    className={`pointer-events-auto transform transition-all duration-300 translate-x-0 animate-slide-in-right p-4 rounded-xl shadow-2xl border backdrop-blur-xl flex items-start gap-3
                    ${n.type === 'success' ? 'bg-emerald-900/90 border-emerald-500/50' : n.type === 'warning' ? 'bg-amber-900/90 border-amber-500/50' : 'bg-slate-800/90 border-slate-600'}`}
                    onClick={() => remove(n.id)}
                >
                    <div className={`p-2 rounded-full ${n.type === 'success' ? 'bg-emerald-500/20' : 'bg-white/10'}`}>
                        {n.type === 'success' ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Bell size={16} className="text-white" />}
                    </div>
                    <div>
                        <h4 className="text-white text-sm font-bold">{n.title}</h4>
                        <p className="text-slate-300 text-xs">{n.message}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

// 0. Onboarding Screen
const OnboardingScreen: React.FC<{ onComplete: (profile: UserProfile) => void }> = ({ onComplete }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<UserProfile>({
        name: '',
        age: 25,
        weight: 70,
        height: 170,
        gender: 'Male',
        goal: 'Maintenance',
        activityLevel: 'Moderate',
        avatar: ''
    });

    const handleNext = () => {
        if (step < 3) setStep(step + 1);
        else {
            // Calculate BMI before saving
            const heightM = formData.height / 100;
            const bmi = parseFloat((formData.weight / (heightM * heightM)).toFixed(1));
            onComplete({ ...formData, bmi });
        }
    };

    return (
        <div className="h-screen w-full bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute top-[-20%] right-[-20%] w-[80%] h-[80%] bg-emerald-500/10 rounded-full blur-[120px]"></div>
            
            <div className="max-w-md w-full bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 relative z-10 shadow-2xl animate-scale-in">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-white italic mb-2">Setup Profile</h1>
                    <div className="flex justify-center gap-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= step ? 'w-8 bg-emerald-500' : 'w-2 bg-slate-700'}`}></div>
                        ))}
                    </div>
                </div>

                {step === 1 && (
                    <div className="space-y-4 animate-fade-in">
                        <div>
                            <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Your Name</label>
                            <input 
                                type="text" 
                                value={formData.name} 
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                placeholder="e.g. Alex Doe"
                                className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 text-white focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Gender</label>
                                <select 
                                    value={formData.gender}
                                    onChange={e => setFormData({...formData, gender: e.target.value as any})}
                                    className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 text-white focus:border-emerald-500 focus:outline-none appearance-none"
                                >
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Age</label>
                                <input 
                                    type="number" 
                                    value={formData.age} 
                                    onChange={e => setFormData({...formData, age: parseInt(e.target.value)})}
                                    className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 text-white focus:border-emerald-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-fade-in">
                        <div>
                            <label className="flex justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">
                                <span>Height (cm)</span>
                                <span className="text-emerald-400">{formData.height} cm</span>
                            </label>
                            <input 
                                type="range" min="120" max="220" 
                                value={formData.height} 
                                onChange={e => setFormData({...formData, height: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                            />
                        </div>
                        <div>
                            <label className="flex justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">
                                <span>Weight (kg)</span>
                                <span className="text-emerald-400">{formData.weight} kg</span>
                            </label>
                            <input 
                                type="range" min="40" max="150" 
                                value={formData.weight} 
                                onChange={e => setFormData({...formData, weight: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                            />
                        </div>
                         <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center">
                            <p className="text-xs text-emerald-400 font-bold uppercase mb-1">Calculated BMI</p>
                            <p className="text-2xl font-black text-white">
                                {(formData.weight / ((formData.height/100) * (formData.height/100))).toFixed(1)}
                            </p>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4 animate-fade-in">
                         <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Primary Goal</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['Weight Loss', 'Muscle Gain', 'Maintenance', 'Endurance'].map(g => (
                                        <button 
                                            key={g}
                                            onClick={() => setFormData({...formData, goal: g as any})}
                                            className={`p-3 rounded-xl text-sm font-bold border transition-all ${formData.goal === g ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-black/20 text-slate-400 border-slate-700 hover:border-slate-500'}`}
                                        >
                                            {g}
                                        </button>
                                    ))}
                                </div>
                        </div>
                        <div>
                                <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Activity Level</label>
                                <select 
                                    value={formData.activityLevel}
                                    onChange={e => setFormData({...formData, activityLevel: e.target.value as any})}
                                    className="w-full bg-black/40 border border-slate-700 rounded-xl p-4 text-white focus:border-emerald-500 focus:outline-none appearance-none"
                                >
                                    <option value="Sedentary">Sedentary (Office Job)</option>
                                    <option value="Light">Light (1-2 days/week)</option>
                                    <option value="Moderate">Moderate (3-5 days/week)</option>
                                    <option value="Active">Active (6-7 days/week)</option>
                                </select>
                        </div>
                    </div>
                )}

                <button 
                    onClick={handleNext}
                    className="w-full mt-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl text-white font-bold text-lg shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                    {step === 3 ? 'Finish Setup' : 'Continue'} <ArrowRight size={20} />
                </button>
            </div>
        </div>
    );
};

// Auth Screen (Unchanged from previous, kept for context)
const AuthScreen: React.FC<{ onAuthenticated: () => void }> = ({ onAuthenticated }) => {
    const [status, setStatus] = useState<'idle' | 'scanning' | 'success'>('idle');

    const handleScan = () => {
        setStatus('scanning');
        setTimeout(() => {
            setStatus('success');
            localStorage.setItem('fitness_auth_token', 'valid');
            setTimeout(() => {
                onAuthenticated();
            }, 800);
        }, 2000);
    };

    return (
        <div className="h-screen w-full bg-slate-950 relative overflow-hidden flex flex-col items-center justify-center">
             <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-emerald-500/10 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[120px]"></div>
             </div>

             <div className="relative z-10 flex flex-col items-center w-full max-w-md px-8">
                 <div className="mb-12 text-center">
                     <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 italic mb-2">Fitness Fusion</h1>
                     <p className="text-slate-400 text-sm">Secure Biometric Entry</p>
                 </div>
                 <button 
                    onClick={handleScan}
                    disabled={status === 'scanning' || status === 'success'}
                    className="relative w-40 h-40 rounded-3xl bg-slate-900 border border-slate-700 flex items-center justify-center mb-12 shadow-[0_0_50px_rgba(0,0,0,0.5)] transition-all hover:border-emerald-500/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.2)] active:scale-95"
                 >
                    {status === 'success' ? (
                        <div className="animate-scale-in"><ShieldCheck size={64} className="text-emerald-400" /></div>
                    ) : (
                        <div className="relative">
                             <ScanFace size={64} className={`text-slate-300 transition-opacity ${status === 'scanning' ? 'opacity-40' : 'opacity-100'}`} />
                             {status === 'scanning' && (
                                 <div className="absolute top-0 left-[-20%] w-[140%] h-1 bg-emerald-400/80 shadow-[0_0_15px_#34d399] animate-scan rounded-full"></div>
                             )}
                        </div>
                    )}
                    
                    <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-slate-600 rounded-tl-lg"></div>
                    <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-slate-600 rounded-tr-lg"></div>
                    <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-slate-600 rounded-bl-lg"></div>
                    <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-slate-600 rounded-br-lg"></div>
                 </button>
                 <div className="h-12 flex flex-col items-center justify-center">
                    {status === 'idle' && <p className="text-slate-400 text-sm font-medium animate-pulse-slow">Tap to Verify Identity</p>}
                    {status === 'scanning' && <p className="text-emerald-400 text-sm font-bold tracking-widest uppercase animate-pulse">Scanning...</p>}
                    {status === 'success' && <p className="text-emerald-400 text-sm font-bold tracking-widest uppercase animate-scale-in">Access Granted</p>}
                 </div>
             </div>
        </div>
    )
}

const LiveHealthMonitor: React.FC<{ device: ConnectedDevice | null, updateGlobalStats: (s: number) => void }> = ({ device, updateGlobalStats }) => {
    const [heartRate, setHeartRate] = useState(72);
    const [history, setHistory] = useState<number[]>(Array(20).fill(72));

    useEffect(() => {
        if (!device || device.status !== 'Connected') return;

        const interval = setInterval(() => {
            setHeartRate(prev => {
                const fluctuation = Math.floor(Math.random() * 7) - 3;
                let newValue = prev + fluctuation;
                if (newValue > 140) newValue = 138;
                if (newValue < 60) newValue = 62;
                return newValue;
            });
            // Simulating step updates
            updateGlobalStats(Math.floor(Math.random() * 5)); 
        }, 1000);

        return () => clearInterval(interval);
    }, [device]);

    useEffect(() => {
        setHistory(prev => [...prev.slice(1), heartRate]);
    }, [heartRate]);

    if (!device || device.status !== 'Connected') return null;

    return (
        <div className={`${GLASS_PANEL} rounded-3xl p-6 mb-6 relative overflow-hidden group`}>
            <div className="absolute right-0 top-0 w-full h-full opacity-20 pointer-events-none">
                <div className="absolute right-10 top-1/2 -translate-y-1/2 w-32 h-32 bg-rose-500 rounded-full blur-[60px] animate-pulse"></div>
            </div>
            <div className="flex justify-between items-start relative z-10">
                <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-rose-500/20 rounded-full animate-pulse border border-rose-500/30"><Activity size={16} className="text-rose-500" /></div>
                    <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">Live Vitals</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 bg-black/20 px-3 py-1 rounded-full">
                    <Bluetooth size={12} className="text-blue-400" />
                    <span>{device.name}</span>
                </div>
            </div>
            <div className="flex items-end gap-4 relative z-10 mt-2">
                <div><span className="text-6xl font-black text-white tracking-tighter drop-shadow-lg">{heartRate}</span><span className="text-slate-400 font-medium ml-2 text-lg">BPM</span></div>
                <div className="flex-1 h-16 flex items-end gap-1 pb-2 opacity-80">
                    {history.map((val, i) => (
                        <div key={i} className="flex-1 bg-gradient-to-t from-rose-600 to-rose-400 rounded-t-sm transition-all duration-300 shadow-[0_0_10px_rgba(244,63,94,0.5)]" style={{ height: `${((val - 50) / 100) * 100}%` }}></div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// 1. Dashboard - Dynamic & AI Powered
interface DashboardProps {
    stats: DailyStats;
    workouts: Workout[];
    connectedDevice: ConnectedDevice | null;
    userProfile: UserProfile;
    refreshAnalysis: () => void;
    updateSteps: (s: number) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, workouts, connectedDevice, userProfile, refreshAnalysis, updateSteps }) => {
  const [insight, setInsight] = useState<{status: string, message: string} | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
      const fetchInsight = async () => {
          setLoadingInsight(true);
          const result = await generateDailyInsight(stats, userProfile);
          setInsight(result);
          setLoadingInsight(false);
      };
      fetchInsight();
  }, [stats.caloriesBurned, stats.steps, userProfile.goal]);

  // Calculate Health Score based on goal targets
  const calScore = Math.min((stats.caloriesBurned / stats.caloriesTarget) * 100, 100);
  const waterScore = Math.min((stats.waterIntake / stats.waterGoal) * 100, 100);
  const stepScore = Math.min((stats.steps / stats.stepGoal) * 100, 100);
  const overallScore = Math.round((calScore + waterScore + stepScore) / 3);

  const data = [
    { name: 'Mon', calories: 2100, duration: 45 },
    { name: 'Tue', calories: 1800, duration: 30 },
    { name: 'Wed', calories: 2400, duration: 60 },
    { name: 'Thu', calories: 2200, duration: 50 },
    { name: 'Fri', calories: 2600, duration: 75 },
    { name: 'Sat', calories: 1500, duration: 20 },
    { name: 'Today', calories: stats.caloriesBurned, duration: stats.activeMinutes },
  ];

  return (
    <div className="p-4 pb-24 md:pb-4 space-y-6 animate-fade-in text-slate-100">
      <header className="flex justify-between items-center pt-2">
        <div>
          <h1 className="text-3xl font-black text-white">Hello, {userProfile.name.split(' ')[0]}</h1>
          <p className="text-slate-400 text-sm flex items-center gap-1 mt-1">
             Today's Focus: <span className="text-emerald-400 font-bold">{userProfile.goal}</span>
          </p>
        </div>
        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 p-[2px]">
             <div className="h-full w-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
                {userProfile.avatar ? (
                    <img src={userProfile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                    <UserIcon className="text-emerald-400" size={20} />
                )}
             </div>
        </div>
      </header>

      {/* AI Insight Card */}
      <div className="bg-gradient-to-r from-indigo-900/60 to-purple-900/60 border border-indigo-500/30 rounded-3xl p-5 relative overflow-hidden backdrop-blur-md shadow-xl">
         <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 blur-[50px] rounded-full"></div>
         <div className="flex justify-between items-start relative z-10">
            <div className="flex items-center gap-2 mb-3">
                <Sparkles size={16} className="text-indigo-300" />
                <span className="text-indigo-200 font-bold text-xs tracking-widest uppercase">AI Health Analysis</span>
            </div>
            <button onClick={refreshAnalysis} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                <RefreshCw size={14} className={`text-indigo-300 ${loadingInsight ? 'animate-spin' : ''}`} />
            </button>
         </div>
         
         {loadingInsight ? (
             <div className="h-12 flex items-center gap-2 text-indigo-200/50 text-sm">
                 <Loader2 className="animate-spin" size={16} /> Analyzing {userProfile.goal} metrics...
             </div>
         ) : (
             <div>
                 <div className="flex items-center gap-2 mb-2">
                    <h3 className={`text-lg font-bold ${insight?.status === 'Excellent' ? 'text-emerald-400' : insight?.status === 'Needs Attention' ? 'text-rose-400' : 'text-white'}`}>
                        {insight?.status}
                    </h3>
                 </div>
                 <p className="text-indigo-100 text-sm leading-relaxed opacity-90 font-medium">
                     "{insight?.message}"
                 </p>
             </div>
         )}
      </div>

      <LiveHealthMonitor device={connectedDevice} updateGlobalStats={updateSteps} />

      {/* Health Score Visual */}
      <div className="flex gap-4">
          <div className={`${GLASS_PANEL} rounded-3xl p-5 flex-1 flex flex-col items-center justify-center relative overflow-hidden`}>
                <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-slate-800" />
                        <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray={351} strokeDashoffset={351 - (351 * overallScore) / 100} className="text-emerald-500 transition-all duration-1000 ease-out" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-black text-white">{overallScore}</span>
                        <span className="text-[10px] text-slate-400 uppercase tracking-widest">Score</span>
                    </div>
                </div>
          </div>
          <div className="flex-1 flex flex-col gap-4">
              <div className={`${GLASS_PANEL} rounded-2xl p-4 flex-1 flex flex-col justify-center`}>
                  <div className="flex justify-between items-end mb-1">
                      <span className="text-xs text-slate-400 font-bold uppercase">Calories</span>
                      <span className="text-xs text-orange-400 font-bold">{Math.round((stats.caloriesBurned / stats.caloriesTarget) * 100)}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 rounded-full" style={{ width: `${Math.min((stats.caloriesBurned / stats.caloriesTarget) * 100, 100)}%` }}></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>{stats.caloriesBurned}</span>
                      <span>{stats.caloriesTarget}</span>
                  </div>
              </div>
              <div className={`${GLASS_PANEL} rounded-2xl p-4 flex-1 flex flex-col justify-center`}>
                   <div className="flex justify-between items-end mb-1">
                      <span className="text-xs text-slate-400 font-bold uppercase">Steps</span>
                      <span className="text-xs text-emerald-400 font-bold">{Math.round((stats.steps / stats.stepGoal) * 100)}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min((stats.steps / stats.stepGoal) * 100, 100)}%` }}></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>{stats.steps}</span>
                      <span>{stats.stepGoal}</span>
                  </div>
              </div>
          </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-4">
         <div className={`${GLASS_PANEL} p-4 rounded-2xl flex items-center gap-3`}>
            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400"><Timer size={20} /></div>
            <div>
                <div className="text-xl font-bold text-white">{stats.activeMinutes}</div>
                <div className="text-xs text-slate-400">Active Min</div>
            </div>
         </div>
         <div className={`${GLASS_PANEL} p-4 rounded-2xl flex items-center gap-3`}>
            <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-400"><Moon size={20} /></div>
            <div>
                <div className="text-xl font-bold text-white">{stats.sleepDuration}h</div>
                <div className="text-xs text-slate-400">Sleep</div>
            </div>
         </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white px-2">Activity Trend</h2>
        <CaloriesChart data={data} />
      </div>
    </div>
  );
};

// Workouts (Refined UI)
const Workouts: React.FC<{ workouts: Workout[], onAdd: (w: Workout) => void }> = ({ workouts, onAdd }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [type, setType] = useState(ActivityType.RUNNING);
  const [duration, setDuration] = useState(30);
  const [intensity, setIntensity] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const handleSubmit = () => {
    const newWorkout: Workout = {
        id: Date.now().toString(),
        type,
        durationMinutes: duration,
        caloriesBurned: Math.floor(duration * (intensity === 'High' ? 12 : intensity === 'Medium' ? 8 : 5)),
        date: new Date().toISOString(),
        intensity
    };
    onAdd(newWorkout);
    setShowAddModal(false);
  };

  const activityConfig: Record<string, { icon: React.ElementType, color: string, label: string }> = {
      [ActivityType.RUNNING]: { icon: Footprints, color: 'text-emerald-400', label: 'Run' },
      [ActivityType.CYCLING]: { icon: Bike, color: 'text-blue-400', label: 'Cycle' },
      [ActivityType.WEIGHTLIFTING]: { icon: Dumbbell, color: 'text-orange-400', label: 'Weights' },
      [ActivityType.YOGA]: { icon: Waves, color: 'text-purple-400', label: 'Yoga' },
      [ActivityType.HIIT]: { icon: Zap, color: 'text-red-400', label: 'HIIT' },
      [ActivityType.SWIMMING]: { icon: Droplets, color: 'text-cyan-400', label: 'Swim' },
  };

  return (
    <div className="h-full flex flex-col relative">
       <div className="pt-6 pb-2 px-4 flex justify-between items-center shrink-0 z-10">
           <div><h1 className="text-3xl font-black text-white">Workouts</h1></div>
           <button onClick={() => setShowAddModal(true)} className="bg-emerald-500 hover:bg-emerald-400 text-white p-3 rounded-full shadow-lg shadow-emerald-500/30 transition-transform active:scale-95"><Plus size={28} strokeWidth={2.5} /></button>
       </div>

       <div className="flex-1 overflow-y-auto p-4 pb-32 space-y-4 custom-scrollbar">
         {workouts.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 text-slate-500 mt-10 border border-dashed border-slate-800 rounded-3xl bg-slate-900/50">
                 <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4"><Dumbbell size={24} className="opacity-40" /></div>
                 <p className="font-medium">No workouts yet.</p>
             </div>
         ) : (
             workouts.slice().reverse().map((w) => {
                const config = activityConfig[w.type] || { icon: Activity, color: 'text-slate-400', label: w.type };
                const Icon = config.icon;
                return (
                  <div key={w.id} className="bg-slate-800/40 backdrop-blur-md border border-white/5 rounded-3xl p-5 flex items-center gap-4 hover:bg-slate-800/60 transition-all group animate-scale-in">
                      <div className={`w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center border border-white/5 shadow-inner`}>
                          <Icon size={20} className={config.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                          <h3 className="text-white font-bold text-lg truncate">{w.type}</h3>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                              <Calendar size={12} /><span>{new Date(w.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                              <span className={`font-bold ${w.intensity === 'High' ? 'text-red-400' : w.intensity === 'Medium' ? 'text-orange-400' : 'text-blue-400'}`}>{w.intensity}</span>
                          </div>
                      </div>
                      <div className="text-right">
                          <div className="text-xl font-black text-white">{w.durationMinutes}<span className="text-xs text-slate-500 font-medium ml-0.5">m</span></div>
                          <div className="text-xs font-bold text-emerald-400 mt-1">{w.caloriesBurned} kcal</div>
                      </div>
                  </div>
                );
             })
         )}
       </div>

       {showAddModal && (
           <div className="fixed inset-0 z-[100] flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
               <div onClick={e => e.stopPropagation()} className="bg-slate-900 w-full md:w-[500px] md:rounded-3xl rounded-t-3xl border border-white/10 shadow-2xl p-6 animate-slide-up">
                   <h2 className="text-2xl font-bold text-white mb-6">Log Workout</h2>
                   <div className="grid grid-cols-3 gap-3 mb-6">
                       {Object.values(ActivityType).slice(0, 6).map((t) => {
                           const config = activityConfig[t];
                           const isSelected = type === t;
                           const Icon = config?.icon || Activity;
                           return (
                               <button key={t} onClick={() => setType(t)} className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${isSelected ? 'bg-emerald-500/10 border-emerald-500' : 'bg-slate-800 border-transparent'}`}>
                                   <Icon size={24} className={`mb-2 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`} />
                                   <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-500'}`}>{config?.label || t}</span>
                               </button>
                           )
                       })}
                   </div>
                   <div className="space-y-4 mb-6 bg-slate-800/50 p-4 rounded-2xl border border-white/5">
                       <div className="flex justify-between items-center">
                           <label className="text-sm font-bold text-slate-400">Duration</label>
                           <span className="text-2xl font-black text-white">{duration}<span className="text-sm text-slate-500 ml-1">min</span></span>
                       </div>
                       <input type="range" min="5" max="180" step="5" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full h-3 bg-slate-700 rounded-full appearance-none accent-emerald-500" />
                   </div>
                   <button onClick={handleSubmit} className="w-full py-4 rounded-2xl bg-emerald-500 text-white font-bold text-lg shadow-xl shadow-emerald-500/20">Save Workout</button>
               </div>
           </div>
       )}
    </div>
  );
};

// 3. Nutrition (Unchanged Logic, just cleaner imports in file)
const Nutrition: React.FC<{ meals: Meal[], onAdd: (m: Meal) => void, waterIntake: number, waterGoal: number, onAddWater: (amount: number) => void }> = ({ meals, onAdd, waterIntake, waterGoal, onAddWater }) => {
  const [inputMode, setInputMode] = useState<'text' | 'camera'>('text');
  const [textInput, setTextInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleTextAnalysis = async () => {
    if (!textInput.trim()) return;
    setIsAnalyzing(true);
    const result = await analyzeMealText(textInput);
    if (result) {
        onAdd({ id: Date.now().toString(), date: new Date().toISOString(), ...result });
        setTextInput('');
    }
    setIsAnalyzing(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzing(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
        const result = await analyzeMealImage((reader.result as string).split(',')[1], file.type);
        if (result) onAdd({ id: Date.now().toString(), date: new Date().toISOString(), imageUrl: reader.result as string, ...result });
        setIsAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  const waterPercentage = Math.min((waterIntake / waterGoal) * 100, 100);

  return (
    <div className="p-4 pb-24 md:pb-4 space-y-6">
       <h1 className="text-2xl font-bold text-white pt-4">Smart Nutrition</h1>
       <div className="bg-gradient-to-br from-cyan-600/20 to-blue-600/20 border border-cyan-500/30 rounded-3xl p-6 relative overflow-hidden backdrop-blur-md">
           <div className="flex justify-between items-start mb-4 relative z-10">
               <div className="flex items-center gap-2">
                   <div className="p-2 bg-cyan-500/20 rounded-xl"><GlassWater size={20} className="text-cyan-400" /></div>
                   <div><h3 className="text-lg font-bold text-white">Hydration</h3><p className="text-xs text-cyan-200">Goal: {waterGoal}ml</p></div>
               </div>
               <div className="text-right"><div className="text-2xl font-black text-white">{waterIntake}<span className="text-sm text-cyan-300/70 ml-1">ml</span></div></div>
           </div>
           <div className="w-full h-4 bg-slate-800/50 rounded-full mb-6 overflow-hidden relative border border-white/5">
               <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" style={{ width: `${waterPercentage}%` }}></div>
           </div>
           <div className="flex gap-3">
               <button onClick={() => onAddWater(250)} className="flex-1 bg-cyan-500/10 border border-cyan-500/30 rounded-xl py-3 flex flex-col items-center gap-1"><Droplets size={18} className="text-cyan-400" /><span className="text-xs font-bold text-cyan-100">+250ml</span></button>
               <button onClick={() => onAddWater(500)} className="flex-1 bg-blue-500/10 border border-blue-500/30 rounded-xl py-3 flex flex-col items-center gap-1"><div className="relative"><GlassWater size={18} className="text-blue-400" /></div><span className="text-xs font-bold text-blue-100">+500ml</span></button>
           </div>
       </div>
       <div className={`${GLASS_PANEL} rounded-3xl p-6 space-y-6`}>
           <div className="flex space-x-6 border-b border-white/10 pb-1">
               <button onClick={() => setInputMode('text')} className={`pb-3 text-sm font-bold ${inputMode === 'text' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-400'}`}>Text</button>
               <button onClick={() => setInputMode('camera')} className={`pb-3 text-sm font-bold ${inputMode === 'camera' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-400'}`}>Photo</button>
           </div>
           {inputMode === 'text' ? (
               <div className="flex gap-3">
                   <input type="text" value={textInput} onChange={(e) => setTextInput(e.target.value)} placeholder="e.g., Oatmeal" className="flex-1 bg-black/30 border border-slate-600 rounded-xl px-4 py-4 text-white focus:border-emerald-500 focus:outline-none" />
                   <button onClick={handleTextAnalysis} disabled={isAnalyzing} className="bg-emerald-500 rounded-xl w-14 flex items-center justify-center text-white">{isAnalyzing ? <Loader2 className="animate-spin" /> : <ArrowRight />}</button>
               </div>
           ) : (
               <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-600 py-10 rounded-2xl relative bg-black/20">
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    {isAnalyzing ? <Loader2 className="animate-spin text-emerald-400" size={32} /> : <div className="text-center"><Camera className="text-white mx-auto mb-3" size={24} /><p className="text-sm text-slate-300">Upload Meal Photo</p></div>}
               </div>
           )}
       </div>
       <div className="space-y-3">
           {meals.slice().reverse().map(m => (
               <div key={m.id} className={`${GLASS_PANEL} rounded-2xl p-3 flex gap-4`}>
                   <div className="w-16 h-16 bg-slate-900 rounded-xl overflow-hidden flex-shrink-0">{m.imageUrl ? <img src={m.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Utensils size={20} className="text-slate-600"/></div>}</div>
                   <div className="flex-1 min-w-0 flex flex-col justify-center"><h4 className="text-white font-bold truncate">{m.name}</h4><div className="text-xs text-slate-400 mt-1"><span className="text-emerald-400 font-bold">{m.calories} kcal</span> • P:{m.protein}g</div></div>
               </div>
           ))}
       </div>
    </div>
  );
};

// 4. Profile (Enhanced)
const Profile: React.FC<{ 
    userProfile: UserProfile;
    onDeviceConnect: (d: ConnectedDevice) => void;
    onAddSleep: (s: SleepSession) => void;
    onLock: () => void;
}> = ({ userProfile, onDeviceConnect, onAddSleep, onLock }) => {
  const [showScanner, setShowScanner] = useState(false);
  const [showSleepModal, setShowSleepModal] = useState(false);
  const [sleepHours, setSleepHours] = useState(7);

  // Calculate Gauge rotation for BMI (15 to 40 scale roughly)
  const bmi = userProfile.bmi || 22;
  const bmiPercent = Math.min(Math.max((bmi - 15) / (35 - 15), 0), 1); // Normalize between 15 and 35
  const needleRotation = -90 + (bmiPercent * 180); 

  return (
      <div className="p-4 pb-24 md:pb-4 space-y-6 overflow-y-auto h-full">
          <div className="flex items-center space-x-5 mb-4 pt-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 p-[3px] shadow-2xl shadow-emerald-500/20">
                   <div className="w-full h-full rounded-full bg-slate-900 overflow-hidden flex items-center justify-center">
                        {userProfile.avatar ? <img src={userProfile.avatar} className="w-full h-full object-cover" /> : <UserIcon size={40} className="text-emerald-400" />}
                   </div>
              </div>
              <div>
                  <h2 className="text-2xl font-bold text-white">{userProfile.name}</h2>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700">{userProfile.age} yrs</span>
                    <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700">{userProfile.height} cm</span>
                    <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700">{userProfile.weight} kg</span>
                  </div>
              </div>
          </div>

          {/* BMI Gauge */}
          <div className={`${GLASS_PANEL} rounded-3xl p-6 relative overflow-hidden`}>
              <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-4">Body Mass Index</h3>
              <div className="flex items-center gap-8">
                  <div className="relative w-32 h-16 mt-4">
                      <div className="absolute w-32 h-32 rounded-full border-[12px] border-slate-800 border-t-emerald-500 border-r-yellow-500 border-l-blue-500 -rotate-45 top-0"></div>
                      <div className="absolute bottom-0 left-1/2 w-1 h-16 bg-white origin-bottom transition-all duration-1000 rounded-full" style={{ transform: `translateX(-50%) rotate(${needleRotation}deg)` }}></div>
                      <div className="absolute bottom-0 left-1/2 w-4 h-4 bg-white rounded-full -translate-x-1/2 translate-y-1/2 shadow-lg"></div>
                  </div>
                  <div>
                      <div className="text-4xl font-black text-white">{bmi}</div>
                      <div className={`text-sm font-bold ${bmi < 18.5 ? 'text-blue-400' : bmi < 25 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                          {bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy' : 'Overweight'}
                      </div>
                  </div>
              </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setShowScanner(true)} className={`${GLASS_PANEL} p-4 rounded-2xl flex flex-col items-center gap-2 hover:bg-slate-800 transition-all`}>
                  <div className="p-3 bg-blue-500/20 rounded-full"><Bluetooth className="text-blue-400" size={20} /></div>
                  <span className="text-xs font-bold text-white">Sync Device</span>
              </button>
              <button onClick={() => setShowSleepModal(true)} className={`${GLASS_PANEL} p-4 rounded-2xl flex flex-col items-center gap-2 hover:bg-slate-800 transition-all`}>
                  <div className="p-3 bg-indigo-500/20 rounded-full"><Moon className="text-indigo-400" size={20} /></div>
                  <span className="text-xs font-bold text-white">Log Sleep</span>
              </button>
          </div>
          
           <button onClick={onLock} className="w-full py-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-400 font-bold flex items-center justify-center gap-2 hover:bg-red-500/20 transition-colors mt-4">
               <LogOut size={18} /> Lock Application
           </button>

          {/* Sleep Modal */}
          {showSleepModal && (
               <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[80] flex items-center justify-center p-4">
                   <div className={`${GLASS_PANEL} w-full max-w-sm rounded-3xl p-6 animate-slide-up`}>
                        <h2 className="text-xl font-bold text-white mb-6">Log Sleep</h2>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between mb-2"><label className="text-slate-400 text-sm">Duration</label><span className="text-white font-bold">{sleepHours} Hours</span></div>
                                <input type="range" min="3" max="12" step="0.5" value={sleepHours} onChange={(e) => setSleepHours(parseFloat(e.target.value))} className="w-full h-2 bg-slate-700 rounded-lg accent-indigo-500" />
                            </div>
                            <button onClick={() => { onAddSleep({ id: Date.now().toString(), date: new Date().toISOString(), durationHours: sleepHours, quality: 'Good', bedTime: '23:00', wakeTime: '07:00' }); setShowSleepModal(false); }} className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold">Save</button>
                            <button onClick={() => setShowSleepModal(false)} className="w-full py-3 text-slate-400 text-sm">Cancel</button>
                        </div>
                   </div>
               </div>
          )}
          {showScanner && <DeviceScannerModal onClose={() => setShowScanner(false)} onConnect={(d) => { onDeviceConnect({...d, status: 'Connected', type: 'Wearable'}); setShowScanner(false); }} />}
      </div>
  );
};

const DeviceScannerModal: React.FC<{ onClose: () => void; onConnect: (device: any) => void }> = ({ onClose, onConnect }) => {
    const [found, setFound] = useState<any[]>([]);
    useEffect(() => { setTimeout(() => setFound([{ id: 'd1', name: 'Polar H10', signal: 'Strong' }]), 2000); }, []);
    return (
        <div className="fixed inset-0 bg-black/90 z-[90] flex items-center justify-center p-4">
            <div className={`${GLASS_PANEL} w-full max-w-sm rounded-3xl p-8 text-center`}>
                <div className="w-16 h-16 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-4 animate-pulse border border-blue-500"><Bluetooth className="text-blue-400" size={32}/></div>
                <h2 className="text-xl font-bold text-white mb-4">Scanning...</h2>
                {found.map(d => <button key={d.id} onClick={() => onConnect(d)} className="w-full bg-slate-800 p-4 rounded-xl text-white font-bold mb-2 flex justify-between items-center">{d.name} <span className="text-emerald-400 text-xs">Connect</span></button>)}
                <button onClick={onClose} className="mt-4 text-slate-500 text-sm">Cancel</button>
            </div>
        </div>
    );
};

// --- Main App Component ---

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isProfileSetup, setIsProfileSetup] = useState(false); // New State

  // Core State
  const [userProfile, setUserProfile] = useState<UserProfile>({
      name: "Guest", age: 25, weight: 70, height: 175, gender: 'Male', goal: 'Maintenance', activityLevel: 'Moderate'
  });

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [sleepSessions, setSleepSessions] = useState<SleepSession[]>([]);
  const [waterLogs, setWaterLogs] = useState<{id: string, amount: number, date: string}[]>([]);
  const [manualSteps, setManualSteps] = useState(0); // From bluetooth

  const [dailyStats, setDailyStats] = useState<DailyStats>({
    steps: 0, stepGoal: 10000, caloriesBurned: 0, caloriesTarget: 2500, caloriesConsumed: 0,
    activeMinutes: 0, waterIntake: 0, waterGoal: 2500, sleepDuration: 0, proteinConsumed: 0, carbsConsumed: 0, fatConsumed: 0
  });

  const [activeBluetoothDevice, setActiveBluetoothDevice] = useState<ConnectedDevice | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Init
  useEffect(() => {
      const token = localStorage.getItem('fitness_auth_token');
      const savedProfile = localStorage.getItem('fitness_profile');
      if (token === 'valid') setIsAuthenticated(true);
      if (savedProfile) {
          setUserProfile(JSON.parse(savedProfile));
          setIsProfileSetup(true);
      }
  }, []);

  const handleProfileComplete = (profile: UserProfile) => {
      setUserProfile(profile);
      setIsProfileSetup(true);
      localStorage.setItem('fitness_profile', JSON.stringify(profile));
  };

  const notify = (title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
      const id = Date.now().toString();
      setNotifications(prev => [...prev, { id, title, message, type, timestamp: Date.now() }]);
      setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  };

  // DYNAMIC STATS CALCULATION
  useEffect(() => {
      const calculateStats = () => {
          // 1. Calculate BMR (Mifflin-St Jeor)
          let bmr = 10 * userProfile.weight + 6.25 * userProfile.height - 5 * userProfile.age;
          bmr += userProfile.gender === 'Male' ? 5 : -161;

          // 2. Activity Multiplier
          const multipliers = { 'Sedentary': 1.2, 'Light': 1.375, 'Moderate': 1.55, 'Active': 1.725 };
          const tdee = bmr * multipliers[userProfile.activityLevel];

          // 3. Goal Adjustment
          let targetCalories = tdee;
          if (userProfile.goal === 'Weight Loss') targetCalories -= 500;
          else if (userProfile.goal === 'Muscle Gain') targetCalories += 300;

          // 4. Aggregates
          const today = new Date().toDateString();
          const daysWorkouts = workouts.filter(w => new Date(w.date).toDateString() === today);
          const daysMeals = meals.filter(m => new Date(m.date).toDateString() === today);
          const workoutCals = daysWorkouts.reduce((acc, w) => acc + w.caloriesBurned, 0);
          const activeMins = daysWorkouts.reduce((acc, w) => acc + w.durationMinutes, 0);
          
          // Steps logic: Base movement + Workout equivalent + Bluetooth updates
          const steps = Math.round(3000 + (activeMins * 100) + manualSteps);

          setDailyStats({
              steps,
              stepGoal: userProfile.goal === 'Weight Loss' ? 10000 : 8000,
              caloriesBurned: Math.round((bmr * 1.1) + workoutCals), // Resting burn + Active burn
              caloriesTarget: Math.round(targetCalories),
              caloriesConsumed: daysMeals.reduce((acc, m) => acc + m.calories, 0),
              activeMinutes: activeMins,
              waterIntake: waterLogs.filter(w => new Date(w.date).toDateString() === today).reduce((acc, w) => acc + w.amount, 0),
              waterGoal: 2000 + (activeMins * 15), // Dynamic water goal
              sleepDuration: sleepSessions.filter(s => new Date(s.date).toDateString() === today)[0]?.durationHours || 0,
              proteinConsumed: daysMeals.reduce((acc, m) => acc + m.protein, 0),
              carbsConsumed: daysMeals.reduce((acc, m) => acc + m.carbs, 0),
              fatConsumed: daysMeals.reduce((acc, m) => acc + m.fat, 0)
          });
      };
      calculateStats();
  }, [userProfile, workouts, meals, sleepSessions, waterLogs, manualSteps]);

  // Handlers
  const handleAddWorkout = (w: Workout) => { setWorkouts(p => [...p, w]); notify("Workout Logged", "Keep pushing!", 'success'); };
  const handleAddMeal = (m: Meal) => { setMeals(p => [...p, m]); notify("Meal Logged", `${m.calories} kcal added`, 'success'); };
  const handleAddSleep = (s: SleepSession) => { setSleepSessions(p => [...p, s]); notify("Sleep Logged", "Sweet dreams!", 'success'); };
  const handleAddWater = (a: number) => { setWaterLogs(p => [...p, {id:Date.now().toString(), amount:a, date:new Date().toISOString()}]); notify("Hydrated", `+${a}ml`, 'success'); };

  // Conditional Renders
  if (!isAuthenticated) return <AuthScreen onAuthenticated={() => setIsAuthenticated(true)} />;
  if (!isProfileSetup) return <OnboardingScreen onComplete={handleProfileComplete} />;

  return (
    <Router>
      <div className={`flex flex-col md:flex-row h-screen ${APP_BG} overflow-hidden font-sans text-slate-100 selection:bg-emerald-500/30`}>
        <NotificationSystem notifications={notifications} remove={(id) => setNotifications(prev => prev.filter(n => n.id !== id))} />
        <Navbar />
        <main className="flex-1 h-full overflow-hidden relative md:flex md:justify-center bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-black to-slate-950">
             <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>
             <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>
             <div className="w-full h-full max-w-3xl md:border-x md:border-white/5 bg-transparent relative z-10">
              <Routes>
                <Route path="/" element={
                  <div className="h-full overflow-y-auto custom-scrollbar">
                    <Dashboard stats={dailyStats} workouts={workouts} connectedDevice={activeBluetoothDevice} userProfile={userProfile} refreshAnalysis={() => {}} updateSteps={(s) => setManualSteps(p => p + s)} />
                  </div>
                } />
                <Route path="/workouts" element={<Workouts workouts={workouts} onAdd={handleAddWorkout} />} />
                <Route path="/nutrition" element={
                   <div className="h-full overflow-y-auto custom-scrollbar">
                      <Nutrition meals={meals} onAdd={handleAddMeal} waterIntake={dailyStats.waterIntake} waterGoal={dailyStats.waterGoal} onAddWater={handleAddWater} />
                   </div>
                } />
                <Route path="/coach" element={<div className="p-4 text-center text-slate-500 mt-20">AI Coach Coming Soon</div>} /> 
                <Route path="/profile" element={
                    <Profile userProfile={userProfile} onDeviceConnect={(d) => { setActiveBluetoothDevice(d); notify("Device Connected", d.name, "success"); }} onAddSleep={handleAddSleep} onLock={() => { setIsAuthenticated(false); localStorage.removeItem('fitness_auth_token'); }} />
                } />
              </Routes>
             </div>
        </main>
      </div>
    </Router>
  );
};

export default App;
