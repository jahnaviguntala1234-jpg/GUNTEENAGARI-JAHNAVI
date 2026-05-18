import React, { useState, useEffect } from 'react';
import { db, auth, OperationType, handleFirestoreError } from '../lib/storage';
import { 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  Search,
  XCircle,
  CheckCircle2,
  BrainCircuit,
  LogOut,
  LayoutDashboard,
  Calendar,
  BookOpen,
  Plus,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';

interface Prediction {
  id: string;
  studentId: string;
  studentName: string;
  subjectName: string;
  predictedScore: number;
  passProbability: number;
  result: string;
  grade: string;
  createdAt: string;
}

interface ExamDate {
  id: string;
  subjectName: string;
  examDate: string;
  notes: string;
  adminEmail: string;
  createdAt: string;
}

export default function TeacherDashboard({ user, profile }: { user: any, profile: any }) {
  const [allPredictions, setAllPredictions] = useState<Prediction[]>([]);
  const [examDates, setExamDates] = useState<ExamDate[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'exams'>('overview');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showExamForm, setShowExamForm] = useState(false);
  
  const [examFormData, setExamFormData] = useState({
    subjectName: '',
    examDate: '',
    notes: ''
  });

  useEffect(() => {
    const unsubPredictions = db.onSnapshot(
      'predictions', 
      (data) => {
        setAllPredictions(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setLoading(false);
      }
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
  }, []);

  const handleDelete = async (predictionId: string) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    await db.deleteDoc('predictions', predictionId);
  };

  const handleExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.addDoc('examDates', {
      ...examFormData,
      adminEmail: user.email,
    });
    setShowExamForm(false);
    setExamFormData({ subjectName: '', examDate: '', notes: '' });
  };

  const deleteExam = async (id: string) => {
    if (!window.confirm("Delete this exam schedule?")) return;
    await db.deleteDoc('examDates', id);
  };

  const handleSignOut = () => {
    auth.signOut();
  };

  const atRiskStudents = allPredictions.filter(p => p.passProbability < 0.5 || p.result === 'Fail');
  const passingStudents = allPredictions.filter(p => p.result === 'Pass');

  const filteredStudents = allPredictions.filter(p => 
    p.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.subjectName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const COLORS = ['#ef4444', '#10b981'];
  const pieData = [
    { name: 'At Risk', value: atRiskStudents.length },
    { name: 'On Track', value: passingStudents.length }
  ];

  const classAvg = allPredictions.length > 0 
    ? (allPredictions.reduce((acc, p) => acc + p.predictedScore, 0) / allPredictions.length).toFixed(1)
    : 'N/A';

  if (loading) return null;

  return (
    <div className="flex flex-col lg:flex-row min-h-screen font-sans bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-white border-b lg:border-r border-slate-200 p-6 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="p-2.5 bg-slate-900 rounded-xl shadow-lg shadow-slate-100">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <h2 className="font-black text-xl tracking-tighter text-slate-900">EduPredict <span className="text-blue-600">Admin</span></h2>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem 
            icon={LayoutDashboard} 
            label="Overview" 
            active={activeTab === 'overview'} 
            onClick={() => setActiveTab('overview')}
          />
          <NavItem 
            icon={Calendar} 
            label="Exam Schedule" 
            active={activeTab === 'exams'} 
            onClick={() => setActiveTab('exams')}
          />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 mb-4">
            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
              <Users className="text-slate-600 w-5 h-5" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="font-bold text-sm truncate">{profile?.name || user.displayName}</p>
              <p className="text-xs text-slate-500 uppercase font-black tracking-tighter opacity-70">Faculty</p>
            </div>
          </div>
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 p-3 text-slate-500 hover:text-red-600 transition-colors font-bold"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 lg:p-10 bg-slate-50/50">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              {activeTab === 'overview' ? 'Institutional Core' : 'Assessment Control'}
            </h1>
            <p className="text-slate-500 font-medium tracking-tight mt-1">
              {activeTab === 'overview' 
                ? 'System-wide predictive analytics and performance audit.' 
                : 'Schedule and manage localized assessment dates.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'exams' && (
              <button 
                onClick={() => setShowExamForm(true)}
                className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-[1.5rem] font-black shadow-xl hover:bg-slate-800 transition-all active:scale-95"
              >
                <Plus className="w-5 h-5" />
                Add Exam Date
              </button>
            )}
            <div className="bg-red-50 text-red-600 px-5 py-2.5 rounded-2xl border border-red-100 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] shadow-sm">
              <AlertTriangle className="w-4 h-4" />
              Secure Admin Space
            </div>
          </div>
        </header>

        {activeTab === 'overview' ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
              <StatCard label="Total Students" value={new Set(allPredictions.map(p => p.studentId)).size.toString()} icon={Users} color="blue" />
              <StatCard label="Overall Avg" value={`${classAvg}%`} icon={TrendingUp} color="emerald" />
              <StatCard label="At Risk" value={atRiskStudents.length.toString()} icon={AlertTriangle} color="red" />
              <StatCard label="Data Points" value={allPredictions.length.toString()} icon={BookOpen} color="indigo" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
              {/* Distribution Chart */}
              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm lg:col-span-2">
                <h3 className="font-black text-2xl mb-8 flex items-center gap-3 tracking-tight">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  Performance Distribution
                </h3>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={allPredictions.slice(0, 15)}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="studentName" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                      <Tooltip contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', padding: '16px'}} />
                      <Bar dataKey="predictedScore" radius={[12, 12, 0, 0]}>
                        {allPredictions.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.result === 'Pass' ? '#3b82f6' : '#ef4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Breakdown */}
              <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <h3 className="font-black text-2xl mb-8 tracking-tight">Status Audit</h3>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        innerRadius={70}
                        outerRadius={90}
                        paddingAngle={8}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span className="text-sm font-black text-emerald-900 uppercase tracking-tighter">On Track</span>
                    </div>
                    <span className="font-black text-2xl text-emerald-600">{passingStudents.length}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-2xl border border-red-100">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <span className="text-sm font-black text-red-900 uppercase tracking-tighter">At Risk</span>
                    </div>
                    <span className="font-black text-2xl text-red-600">{atRiskStudents.length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden mb-10">
              <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/20">
                <h3 className="font-black text-2xl tracking-tighter text-slate-900">Performance Ledger</h3>
                <div className="flex items-center gap-3 px-5 py-3 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <Search className="w-5 h-5 text-slate-300" />
                  <input 
                    type="text" 
                    placeholder="Search ledger..." 
                    className="bg-transparent text-sm focus:outline-none w-56 font-bold text-slate-700" 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/40">
                      <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Student Profile</th>
                      <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Module</th>
                      <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Simulated Score</th>
                      <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Audit Prob</th>
                      <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Validation</th>
                      <th className="px-10 py-6"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50/50 transition-all group">
                        <td className="px-10 py-6">
                          <p className="font-black text-slate-900 text-lg tracking-tight group-hover:text-blue-600 transition-colors">{student.studentName}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{student.studentId.slice(0, 8)}</p>
                        </td>
                        <td className="px-10 py-6 font-bold text-slate-600">{student.subjectName}</td>
                        <td className="px-10 py-6 text-center font-mono font-black text-slate-900 text-lg">{student.predictedScore}%</td>
                        <td className="px-10 py-6 text-center font-mono text-sm font-bold text-slate-500">{(student.passProbability * 100).toFixed(0)}%</td>
                        <td className="px-10 py-6 text-center">
                          <span className={`px-4 py-1.5 ${student.result === 'Pass' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'} text-[10px] font-black rounded-full uppercase tracking-widest shadow-sm`}>
                            {student.result}
                          </span>
                        </td>
                        <td className="px-10 py-6 text-right">
                          <button 
                            onClick={() => handleDelete(student.id)}
                            className="p-3 bg-slate-50 text-slate-300 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all shadow-sm"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h3 className="font-black text-2xl mb-8 tracking-tight">Active Calendars</h3>
              <div className="space-y-4">
                {examDates.map((exam) => (
                  <div key={exam.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100 group transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-200/50">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex flex-col items-center justify-center font-black text-slate-900 border border-slate-100">
                        <span className="text-2xl leading-none">{new Date(exam.examDate).getDate()}</span>
                        <span className="text-[10px] uppercase text-blue-600 font-black tracking-widest">{new Date(exam.examDate).toLocaleString('default', { month: 'short' })}</span>
                      </div>
                      <div>
                        <h4 className="font-black text-slate-900 text-xl tracking-tight">{exam.subjectName}</h4>
                        <p className="text-xs text-slate-500 font-bold mt-1 uppercase tracking-tight">{exam.notes || 'Routine Assessment cycle.'}</p>
                        <p className="text-[9px] text-slate-300 font-black uppercase mt-2 tracking-widest flex items-center gap-2">
                           <div className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                           Recorded by {exam.adminEmail || 'Admin Node'}
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteExam(exam.id)}
                      className="p-3 text-slate-300 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                ))}
                {examDates.length === 0 && (
                  <div className="text-center py-24 opacity-30">
                    <Calendar className="w-16 h-16 mx-auto mb-6 text-slate-200" />
                    <p className="font-black uppercase tracking-widest text-slate-400">Calendar Empty</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-900 p-12 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                  <h3 className="font-black text-2xl mb-6 tracking-tight">Calendar Master Control</h3>
                  <p className="text-slate-400 text-sm mb-10 leading-relaxed font-medium">
                    Broadcast examination dates system-wide. Controlled publishing initiates the following protocols:
                  </p>
                  <ul className="space-y-6 text-xs text-slate-400 font-bold uppercase tracking-widest">
                    <li className="flex items-center gap-4">
                      <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                      Instant Global Propagation
                    </li>
                    <li className="flex items-center gap-4">
                      <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                      Dynamic Countdown Synchronization
                    </li>
                    <li className="flex items-center gap-4">
                      <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                      Critical Preparation Flagging
                    </li>
                  </ul>
                  <div className="mt-12 p-6 bg-white/5 rounded-3xl border border-white/10 italic text-xs text-slate-400 leading-relaxed">
                    "Centralized scheduling is the anchor of institutional academic discipline."
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 blur-[120px] rounded-full -mr-40 -mt-40 group-hover:bg-blue-600/20 transition-all" />
            </div>
          </div>
        )}
      </main>

      {/* Modal */}
      <AnimatePresence>
        {showExamForm && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] p-10"
            >
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-3xl font-black tracking-tighter">New Assessment</h2>
                <button onClick={() => setShowExamForm(false)} className="text-slate-300 hover:text-slate-900 transition-colors group">
                  <XCircle className="w-8 h-8" />
                </button>
              </div>
              <form onSubmit={handleExamSubmit} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Module Recognition</label>
                  <input 
                    type="text" required placeholder="e.g. Theoretical Physics"
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-100 font-bold transition-all"
                    value={examFormData.subjectName}
                    onChange={e => setExamFormData({...examFormData, subjectName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Assessment Horizon</label>
                  <input 
                    type="date" required
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-100 font-bold transition-all"
                    value={examFormData.examDate}
                    onChange={e => setExamFormData({...examFormData, examDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Operational Brief</label>
                  <textarea 
                    placeholder="Preparation criteria, syllabus nodes..."
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-100 font-bold transition-all min-h-[100px]"
                    value={examFormData.notes}
                    onChange={e => setExamFormData({...examFormData, notes: e.target.value})}
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-slate-900 text-white font-black py-5 rounded-[1.5rem] shadow-xl mt-6 active:scale-[0.98] transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                >
                  <Calendar className="w-5 h-5 text-blue-400" />
                  Commit to Schedule
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${active ? 'bg-slate-900 text-white font-black shadow-xl shadow-slate-200' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
    >
      <Icon className={`w-5 h-5 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
      <span className="text-sm font-black uppercase tracking-tighter">{label}</span>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string, value: string, icon: any, color: string }) {
  const colors: any = {
    blue: 'bg-blue-100 text-blue-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    red: 'bg-red-100 text-red-600',
    indigo: 'bg-indigo-100 text-indigo-600'
  };

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:shadow-xl transition-all">
      <div className="flex items-center gap-5">
        <div className={`p-5 rounded-2xl ${colors[color]} group-hover:scale-110 transition-transform`}>
          <Icon className="w-7 h-7" />
        </div>
        <div>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{label}</p>
          <p className="text-3xl font-black text-slate-900 tracking-tighter">{value}</p>
        </div>
      </div>
    </div>
  );
}
