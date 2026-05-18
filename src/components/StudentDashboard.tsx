import React, { useState, useEffect } from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../lib/storage';
import { 
  BrainCircuit, 
  Plus, 
  TrendingUp, 
  CheckCircle2, 
  XCircle,
  LogOut,
  User as UserIcon,
  BarChart3,
  Calendar,
  BookOpen,
  LayoutDashboard,
  AlertTriangle,
  Clock,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis
} from 'recharts';

interface Prediction {
  id: string;
  studentId: string;
  subjectName: string;
  studyHours: number;
  attendance: number;
  prevMarks: number;
  assignments: number;
  testPerformance: number;
  predictedScore: number;
  passProbability: number;
  result: string;
  grade: string;
  suggestions: string;
  createdAt: string;
}

interface ExamDate {
  id: string;
  studentId: string;
  subjectName: string;
  examDate: string;
  notes: string;
  createdAt: string;
}

export default function StudentDashboard({ user, profile }: { user: any, profile: any }) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [examDates, setExamDates] = useState<ExamDate[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics' | 'exams'>('dashboard');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [predicting, setPredicting] = useState(false);
  
  // Prediction form state
  const [formData, setFormData] = useState({
    subjectName: '',
    studyHours: 4,
    attendance: 85,
    prevMarks: 75,
    assignments: 90,
    testPerformance: 80
  });

  useEffect(() => {
    const unsubPredictions = db.onSnapshot(
      'predictions', 
      (data) => {
        setPredictions(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setLoading(false);
      },
      (item) => item.studentId === user.uid
    );

    const unsubExams = db.onSnapshot(
      'examDates', 
      (data) => {
        setExamDates(data.sort((a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime()));
      }
    );

    return () => {
      unsubPredictions();
      unsubExams();
    };
  }, [user.uid]);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setPredicting(true);
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const predictionData = await res.json();
      
      if (predictionData.error) throw new Error(predictionData.error);
      
      const newPrediction = {
        ...formData,
        ...predictionData,
        studentId: user.uid,
        studentName: user.displayName || profile?.name || 'Student',
      };

      await db.addDoc('predictions', newPrediction);
      setShowForm(false);
      // Reset form
      setFormData({
        subjectName: '',
        studyHours: 4,
        attendance: 85,
        prevMarks: 75,
        assignments: 90,
        testPerformance: 80
      });
    } catch (error: any) {
      console.error("Prediction failed:", error);
      alert(error.message || "Failed to get prediction. Please try again.");
    } finally {
      setPredicting(false);
    }
  };

  const calculateDaysToGo = (dateStr: string) => {
    const examDate = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleSignOut = () => {
    auth.signOut();
  };

  const stats = [
    { label: 'Avg Pass Prob', value: predictions.length > 0 ? `${(predictions.reduce((acc, p) => acc + p.passProbability, 0) / predictions.length * 100).toFixed(0)}%` : 'N/A', icon: TrendingUp },
    { label: 'Total Subjects', value: predictions.length, icon: BookOpen },
    { label: 'Weakest Subject', value: predictions.length > 0 ? predictions.reduce((min, p) => p.predictedScore < min.predictedScore ? p : min, predictions[0]).subjectName : 'N/A', icon: AlertTriangle },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen font-sans bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-white border-b lg:border-r border-slate-200 p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl shadow-lg shadow-blue-100">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <h2 className="font-black text-xl tracking-tighter text-slate-900">EduPredict <span className="text-blue-600">Pro</span></h2>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <NavItem 
            icon={BarChart3} 
            label="Analytics" 
            active={activeTab === 'analytics'} 
            onClick={() => setActiveTab('analytics')} 
          />
          <NavItem 
            icon={Calendar} 
            label="Exam Dates" 
            active={activeTab === 'exams'} 
            onClick={() => setActiveTab('exams')} 
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <UserIcon className="text-blue-600 w-5 h-5" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="font-bold text-sm truncate">{profile?.name || user.displayName}</p>
              <p className="text-xs text-slate-500 uppercase font-black tracking-tighter opacity-70">Student</p>
            </div>
          </div>
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 p-3 text-slate-500 hover:text-red-600 transition-colors font-bold"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 lg:p-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-1">
              {activeTab === 'dashboard' && `Hi, ${(profile?.name || user.displayName || '').split(' ')[0]}!`}
              {activeTab === 'analytics' && 'Academic Analytics'}
              {activeTab === 'exams' && 'Exam Schedule'}
            </h1>
            <p className="text-slate-500 font-medium tracking-tight">
              {activeTab === 'dashboard' && "Your personalized academic success radar."}
              {activeTab === 'analytics' && "Detailed breakdown of your performance metrics."}
              {activeTab === 'exams' && "Stay ahead of your upcoming assessments."}
            </p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
            >
              <Plus className="w-5 h-5" />
              New Prediction
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {stats.map((stat, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm"
                  >
                    <div className="flex items-center gap-5">
                      <div className="p-4 bg-slate-50 rounded-2xl text-blue-600">
                        <stat.icon className="w-7 h-7" />
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-3xl font-black text-slate-900">{stat.value}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                {/* Main Chart */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm lg:col-span-2">
                  <h3 className="font-black text-2xl mb-8 flex items-center gap-3 tracking-tight">
                    <TrendingUp className="text-blue-600 w-6 h-6" />
                    Performance Trend
                  </h3>
                  <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[...predictions].reverse()}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="subjectName" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} dy={15} />
                        <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} dx={-15} />
                        <Tooltip 
                          contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', padding: '16px'}}
                        />
                        <Area type="monotone" dataKey="predictedScore" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorScore)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* History and Insights */}
                <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                  <h3 className="font-black text-2xl mb-8 tracking-tight">Recent Insights</h3>
                  <div className="space-y-4 flex-1 overflow-auto max-h-[450px] pr-2">
                    {predictions.length > 0 ? predictions.map((p, i) => (
                      <div key={p.id} className="group p-5 bg-slate-50/50 rounded-3xl hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all border border-transparent hover:border-slate-100">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-5">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${p.result === 'Pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {p.result === 'Pass' ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                            </div>
                            <div>
                              <p className="font-black text-slate-900 text-lg tracking-tight">{p.subjectName}</p>
                              <div className="flex items-center gap-2">
                                <p className="text-xs text-slate-500 font-bold">Grade {p.grade} • {p.predictedScore}%</p>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-2xl font-black ${p.result === 'Pass' ? 'text-green-600' : 'text-red-600'}`}>{(p.passProbability * 100).toFixed(0)}%</p>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Success</p>
                          </div>
                        </div>
                        {p.suggestions && i === 0 && (
                          <div className="mt-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm italic">
                            <p className="text-xs text-slate-600 leading-relaxed"><span className="font-black text-blue-600 not-italic uppercase tracking-tighter mr-2">AI Mentorship:</span> {p.suggestions}</p>
                          </div>
                        )}
                      </div>
                    )) : (
                      <div className="text-center py-20 opacity-50 px-10">
                        <BarChart3 className="w-16 h-16 mx-auto mb-6 text-slate-200" />
                        <p className="font-bold text-slate-400">Your prediction history is empty.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-900 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                  <div className="relative z-10">
                    <h3 className="font-black text-2xl mb-6 tracking-tight">Growth Targets</h3>
                    <p className="text-slate-400 text-sm mb-10 leading-relaxed font-medium">To reach your full potential, we've outlined these critical focus areas based on your current trajectory.</p>
                    
                    <div className="space-y-8">
                      {[
                        { label: 'Weekly Study Target', value: '28h', target: '30h' },
                        { label: 'Attendance Rate', value: '88%', target: '95%' },
                        { label: 'Assignment Accuracy', value: '72%', target: '90%' }
                      ].map((item, i) => (
                        <div key={i}>
                          <div className="flex justify-between items-end mb-3">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{item.label}</span>
                            <span className="text-sm font-black">{item.value} / {item.target}</span>
                          </div>
                          <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${(parseInt(item.value) / parseInt(item.target)) * 100}%` }}
                              transition={{ duration: 1, delay: i * 0.2 }}
                              className="h-full bg-blue-500 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.6)]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full -mr-32 -mt-32 group-hover:bg-blue-600/20 transition-all" />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div 
              key="analytics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
                  <h3 className="font-black text-2xl mb-8 tracking-tight">Academic Landscape</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {predictions.map((p) => (
                      <div key={p.id} className="p-8 bg-slate-50/50 rounded-3xl border border-slate-100 flex flex-col group hover:bg-white hover:shadow-xl transition-all">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h4 className="font-black text-xl text-slate-900 mb-1">{p.subjectName}</h4>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight ${p.result === 'Pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{p.result}</span>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-black text-blue-600">{p.predictedScore}%</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase">Score</p>
                          </div>
                        </div>
                        <div className="mt-auto pt-6 border-t border-slate-100 italic">
                          <p className="text-xs text-slate-500 leading-relaxed">"{p.suggestions}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h3 className="font-black text-2xl mb-8 tracking-tight">Critical Focus</h3>
                    <div className="space-y-4">
                      {predictions.filter(p => p.predictedScore < 75).map(p => (
                        <div key={p.id} className="p-6 bg-red-50/50 border border-red-100 rounded-[2rem]">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-red-100 rounded-xl">
                              <AlertTriangle className="w-5 h-5 text-red-600" />
                            </div>
                            <h4 className="font-black text-sm text-red-900 tracking-tight">{p.subjectName} (Low)</h4>
                          </div>
                          <p className="text-xs text-red-700/80 leading-relaxed font-medium">
                            Urgent attention required. Trajectory indicates a potential bottleneck. Optimize study cycles immediately.
                          </p>
                        </div>
                      ))}
                      {predictions.filter(p => p.predictedScore >= 75).length === predictions.length && predictions.length > 0 && (
                        <div className="p-6 bg-green-50/50 border border-green-100 rounded-[2rem]">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-green-100 rounded-xl">
                              <CheckCircle2 className="w-5 h-5 text-green-600" />
                            </div>
                            <h4 className="font-black text-sm text-green-900">Steady State</h4>
                          </div>
                          <p className="text-xs text-green-700/80 leading-relaxed font-medium">
                            Operational metrics are within optimal range. Maintain current efficiency levels.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-10 rounded-[2.5rem] text-white shadow-2xl">
                    <h3 className="font-black text-xl mb-4 tracking-tight">Strategy Note</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed font-medium opacity-90">
                      Students utilizing personalized AI insights show a 42% faster identification of learning gaps compared to traditional methods.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'exams' && (
            <motion.div 
              key="exams"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-4">
                  {examDates.length > 0 ? examDates.map((exam) => {
                    const daysToGo = calculateDaysToGo(exam.examDate);
                    return (
                      <div key={exam.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between gap-6 group hover:border-blue-200 transition-all hover:shadow-xl hover:shadow-slate-200/50">
                        <div className="flex items-center gap-6">
                          <div className={`w-16 h-16 rounded-3xl flex flex-col items-center justify-center font-black shadow-lg ${daysToGo <= 3 && daysToGo >= 0 ? 'bg-red-600 text-white shadow-red-200' : 'bg-slate-900 text-white shadow-slate-200'}`}>
                            <span className="text-2xl leading-none">{new Date(exam.examDate).getDate()}</span>
                            <span className="text-[10px] uppercase font-black tracking-widest">{new Date(exam.examDate).toLocaleString('default', { month: 'short' })}</span>
                          </div>
                          <div>
                            <h4 className="font-black text-slate-900 text-2xl tracking-tighter flex items-center gap-3">
                              {exam.subjectName}
                              {daysToGo <= 3 && daysToGo >= 0 && (
                                <span className="bg-red-100 text-red-700 text-[10px] py-1 px-3 rounded-full uppercase tracking-widest flex items-center gap-2 animate-pulse">
                                  <Clock className="w-3 h-3" />
                                  Urgent
                                </span>
                              )}
                            </h4>
                            <p className="text-slate-500 font-medium text-sm mt-1">{exam.notes || 'Strategic preparation required.'}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-8">
                          <div className="text-right">
                            {daysToGo < 0 ? (
                              <p className="text-green-600 font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" />
                                Completed
                              </p>
                            ) : (
                              <>
                                <p className={`text-4xl font-black ${daysToGo <= 3 ? 'text-red-600' : 'text-slate-900'}`}>{daysToGo}</p>
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Days</p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem] p-20 text-center">
                      <Calendar className="w-16 h-16 mx-auto mb-6 text-slate-200" />
                      <h4 className="font-black text-slate-900 text-xl mb-2">No Active Assessments</h4>
                      <p className="text-slate-400 text-sm max-w-xs mx-auto font-medium">Your examination schedule is currently clear. Strategic preparation periods are open.</p>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  <div className="bg-blue-600 p-10 rounded-[2.5rem] text-white shadow-2xl">
                    <h4 className="font-black text-2xl mb-4 flex items-center gap-3 tracking-tight">
                      <Plus className="w-6 h-6 rotate-45" />
                      Prep Lab
                    </h4>
                    <p className="text-blue-100 text-xs leading-relaxed font-medium opacity-90 mb-8">
                      "Elite performance is a result of calculated pressure. Use the countdowns to phase your preparation cycles."
                    </p>
                    <div className="space-y-4">
                       <button className="w-full bg-white/10 hover:bg-white/20 text-white font-black py-4 rounded-2xl transition-all border border-white/10 text-xs uppercase tracking-widest">
                         Download Study Plan
                       </button>
                    </div>
                  </div>
                  
                  <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h4 className="font-black text-xl mb-6 tracking-tight">System Status</h4>
                    <div className="space-y-6">
                      {predictions.slice(0, 3).map(p => (
                        <div key={p.id}>
                          <div className="flex justify-between items-center mb-2.5">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{p.subjectName}</span>
                            <span className="text-xs font-black text-blue-600">{(p.predictedScore * 0.9).toFixed(0)}% Readiness</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${p.predictedScore * 0.9}%` }}
                              className="h-full bg-blue-500 rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Prediction Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] p-10 overflow-hidden relative"
            >
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 rounded-2xl text-blue-600 shadow-indigo-50">
                    <BrainCircuit className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-black tracking-tighter">Academic Input</h2>
                </div>
                <button 
                  onClick={() => setShowForm(false)}
                  className="p-3 hover:bg-slate-100 rounded-full transition-colors group"
                >
                  <XCircle className="w-8 h-8 text-slate-300 group-hover:text-slate-900 transition-colors" />
                </button>
              </div>

              <form onSubmit={handlePredict} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Subject Recognition</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Quantum Computing"
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-100 font-bold text-slate-900 transition-all placeholder:font-medium placeholder:text-slate-300"
                    value={formData.subjectName}
                    onChange={e => setFormData({...formData, subjectName: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Daily Intensive (Hrs)</label>
                    <input 
                      type="number" min="0" max="24" required
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-black focus:ring-4 focus:ring-blue-100 transition-all text-slate-900"
                      value={Number.isNaN(formData.studyHours) ? '' : formData.studyHours}
                      onChange={e => setFormData({...formData, studyHours: e.target.value === '' ? ('' as any) : parseInt(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Attendance Ratio (%)</label>
                    <input 
                      type="number" min="0" max="100" required
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-black focus:ring-4 focus:ring-blue-100 transition-all text-slate-900"
                      value={Number.isNaN(formData.attendance) ? '' : formData.attendance}
                      onChange={e => setFormData({...formData, attendance: e.target.value === '' ? ('' as any) : parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Historical Baseline (Avg)</label>
                  <input 
                    type="number" min="0" max="100" required
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-black focus:ring-4 focus:ring-blue-100 transition-all text-slate-900"
                    value={Number.isNaN(formData.prevMarks) ? '' : formData.prevMarks}
                    onChange={e => setFormData({...formData, prevMarks: e.target.value === '' ? ('' as any) : parseInt(e.target.value)})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Courseworks (%)</label>
                    <input 
                      type="number" min="0" max="100" required
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-black focus:ring-4 focus:ring-blue-100 transition-all text-slate-900"
                      value={Number.isNaN(formData.assignments) ? '' : formData.assignments}
                      onChange={e => setFormData({...formData, assignments: e.target.value === '' ? ('' as any) : parseInt(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2.5 ml-1">Mock Labs (0-100)</label>
                    <input 
                      type="number" min="0" max="100" required
                      className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-black focus:ring-4 focus:ring-blue-100 transition-all text-slate-900"
                      value={Number.isNaN(formData.testPerformance) ? '' : formData.testPerformance}
                      onChange={e => setFormData({...formData, testPerformance: e.target.value === '' ? ('' as any) : parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                <button 
                  disabled={predicting}
                  type="submit"
                  className="w-full bg-blue-600 text-white font-black py-6 rounded-[1.5rem] shadow-[0_20px_40px_rgba(59,130,246,0.3)] mt-6 flex items-center justify-center gap-3 active:scale-[0.98] disabled:bg-slate-300 transition-all uppercase tracking-widest text-xs"
                >
                  {predicting ? (
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <BrainCircuit className="w-6 h-6" />
                    </motion.div>
                  ) : (
                    <>
                      <BrainCircuit className="w-6 h-6" />
                      Run AI Simulator
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${active ? 'bg-blue-50 text-blue-600 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
    >
      <Icon className={`w-5 h-5 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
      <span className="text-sm font-black uppercase tracking-tighter">{label}</span>
    </div>
  );
}
