import React, { useState } from 'react';
import { auth } from '../lib/storage';
import { BrainCircuit, GraduationCap, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const [loading, setLoading] = useState(false);

  const handleStudentLogin = async () => {
    setLoading(true);
    await auth.signInWithPopup();
    setLoading(false);
  };

  const handleTeacherLogin = async () => {
    setLoading(true);
    await auth.loginAsTeacher();
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-30 -mr-48 -mt-48"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-30 -ml-48 -mb-48"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-200/50 p-8 md:p-12 relative z-10 border border-slate-100"
      >
        <div className="text-center mb-10">
          <div className="inline-flex p-4 bg-blue-50 rounded-2xl mb-6">
            <BrainCircuit className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">EduPredict Pro</h1>
          <p className="text-slate-500 font-medium italic">Empowering Academic Success through AI</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleStudentLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 px-8 py-4 rounded-2xl font-bold text-white transition-all active:scale-[0.98] shadow-lg shadow-blue-200"
          >
            <GraduationCap className="w-6 h-6" />
            Login as Student
          </button>

          <button
            onClick={handleTeacherLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-4 bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 px-8 py-4 rounded-2xl font-bold text-slate-700 transition-all active:scale-[0.98]"
          >
            <Users className="w-6 h-6" />
            Login as Faculty
          </button>
        </div>

        <p className="mt-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest leading-loose">
          Demo Mode Active<br/>
          No registration required
        </p>
      </motion.div>
    </div>
  );
}
