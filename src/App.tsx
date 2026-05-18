import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate
} from 'react-router-dom';
import { auth, db, OperationType, handleFirestoreError } from './lib/storage';
import { BrainCircuit } from 'lucide-react';

// Pages
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import Login from './components/Login';
import LandingPage from './components/LandingPage';

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const authUnsubscribe = auth.onAuthStateChanged(async (user) => {
      setUser(user);
      if (user) {
        // Mock profile fetch
        const existingProfile = await db.getDoc('users', user.uid);
        
        if (existingProfile) {
          setProfile(existingProfile as UserProfile);
          setLoading(false);
        } else {
          // Default Role Logic
          const adminEmails = ['jahnaviguntala1234@gmail.com', 'admin@edupredict.com'];
          const teacherEmails = ['teacher@edupredict.com', 'faculty@edupredict.com'];
          
          let role: 'student' | 'teacher' | 'admin' = 'student';
          if (adminEmails.includes(user.email || '')) role = 'admin';
          else if (teacherEmails.includes(user.email || '')) role = 'teacher';

          const newProfile: UserProfile = {
            userId: user.uid,
            name: user.displayName || 'Demo User',
            email: user.email || '',
            role: role,
          };
          
          await db.setDoc('users', user.uid, newProfile);
          setProfile(newProfile);
          setLoading(false);
        }
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      authUnsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <BrainCircuit className="w-12 h-12 text-blue-600 animate-pulse" />
          <p className="text-slate-600 font-medium tracking-tight">Loading EduPredict Pro...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Routes>
          <Route path="/home" element={<LandingPage />} />
          
          <Route 
            path="/login" 
            element={!user ? <Login /> : <Navigate to="/" />} 
          />
          
          <Route 
            path="/" 
            element={
              user ? (
                profile?.role === 'teacher' || profile?.role === 'admin' ? (
                  <Navigate to="/faculty" />
                ) : (
                  <StudentDashboard user={user} profile={profile} />
                )
              ) : (
                <Navigate to="/home" />
              )
            } 
          />

          <Route 
            path="/faculty" 
            element={
              user && (profile?.role === 'teacher' || profile?.role === 'admin') ? (
                <TeacherDashboard user={user} profile={profile} />
              ) : (
                <Navigate to="/" />
              )
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}
