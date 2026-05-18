import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BrainCircuit, 
  ChevronRight, 
  TrendingUp, 
  ShieldCheck, 
  Clock,
  Sparkles,
  BarChart3,
  CheckCircle2
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-slate-900 rounded-lg shadow-lg">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-black tracking-tighter text-slate-900">EduPredict <span className="text-blue-600">Pro</span></span>
        </div>
        <button 
          onClick={() => navigate('/login')}
          className="bg-white px-6 py-2.5 rounded-full font-bold text-sm text-slate-900 shadow-sm border border-slate-200 hover:bg-slate-50 transition-all active:scale-95"
        >
          Sign In
        </button>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-32 flex flex-col items-center text-center relative">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-blue-600/5 blur-[120px] rounded-full -z-10" />
        
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-black uppercase tracking-widest mb-8 border border-blue-100">
            <Sparkles className="w-3 h-3" />
            Empowering Academic Success
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tighter mb-8 leading-[1.05]">
            Predict Your Next <br />
            <span className="text-blue-600">Exam Performance.</span>
          </h1>
          <p className="max-w-2xl text-slate-500 text-lg md:text-xl font-medium leading-relaxed mb-12">
            Harness the power of AI to analyze your study habits, attendance, and history. 
            Get detailed insights and personalized roadmaps to bridge your performance gaps.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigate('/login')}
              className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-lg shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 active:scale-95 group"
            >
              Get My Prediction
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="bg-white text-slate-600 px-10 py-5 rounded-2xl font-black text-lg border border-slate-200 hover:bg-slate-50 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-sm"
            >
              Learn More
            </button>
          </div>
        </motion.div>

        {/* Feature Cards Preview */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
          <FeatureCard 
            icon={TrendingUp} 
            title="Trend Analysis" 
            description="Visualize your academic progress across the semester with dynamic charts." 
            delay={0.2}
          />
          <FeatureCard 
            icon={Clock} 
            title="Study Efficiency" 
            description="Understand how your daily study hours translate to actual grade improvements." 
            delay={0.3}
          />
          <FeatureCard 
            icon={ShieldCheck} 
            title="Institutional Grade" 
            description="Our AI considers your assignments and attendance for maximum accuracy." 
            delay={0.4}
          />
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-slate-900 py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="text-left max-w-md">
              <h2 className="text-4xl font-black text-white tracking-tight mb-6">Built for Modern Educational Excellence</h2>
              <p className="text-slate-400 font-medium leading-relaxed">
                We believe every student deserves a clear roadmap. EduPredict Pro eliminates the uncertainty of "Will I pass?" and replaces it with data-driven confidence.
              </p>
              <ul className="mt-10 space-y-4">
                {['Real-time AI Processing', 'Weak Subject Detection', 'Exam Countdown Reminders', 'Teacher-verified Content'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-white font-bold text-sm">
                    <div className="p-1 bg-blue-500 rounded-full">
                      <CheckCircle2 className="w-3 h-3 text-white" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="grid grid-cols-2 gap-4 flex-1 max-w-xl w-full">
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm text-center">
                <BarChart3 className="w-10 h-10 text-blue-400 mx-auto mb-4" />
                <p className="text-3xl font-black text-white mb-2">94%</p>
                <p className="text-xs text-slate-500 font-black uppercase tracking-widest">Prediction Precision</p>
              </div>
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-sm text-center mt-8 md:mt-0">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-4" />
                <p className="text-3xl font-black text-white mb-2">12k+</p>
                <p className="text-xs text-slate-500 font-black uppercase tracking-widest">Students Guided</p>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-full h-full opacity-30 select-none pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/20 blur-[160px] rounded-full" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50 grayscale hover:grayscale-0 transition-all cursor-pointer">
            <BrainCircuit className="text-slate-900 w-5 h-5" />
            <span className="text-sm font-black tracking-tighter text-slate-900 uppercase">EduPredict Pro</span>
          </div>
          <p className="text-xs text-slate-400 font-medium">© 2026 EduPredict Pro. All rights reserved. Precision Educational Analytics.</p>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Support'].map((p, i) => (
              <a key={i} href="#" className="text-xs text-slate-500 hover:text-blue-600 transition-all font-bold">{p}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, delay = 0 }: { icon: any, title: string, description: string, delay?: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white p-10 rounded-[32px] border border-slate-100 shadow-sm shadow-slate-200/50 hover:shadow-xl hover:-translate-y-2 transition-all group text-left"
    >
      <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-8 border border-slate-100 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-500">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">{title}</h3>
      <p className="text-slate-500 text-sm font-medium leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}
