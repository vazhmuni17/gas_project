import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Leaf, Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { adminApi } from '../utils/api';

interface LoginViewProps {
  onLogin: () => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLoginUser = async (selectedEmail: string, selectedPass: string) => {
    setIsLoading(true);
    setError(null);
    setEmail(selectedEmail);
    setPassword(selectedPass);

    try {
      // Authenticate against Spring Boot REST API
      await adminApi.login(selectedEmail, selectedPass);
      setIsLoading(false);
      onLogin();
    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || 'Authentication failed. Please check credentials or API server status.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLoginUser(email, password);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 relative overflow-hidden font-sans">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl opacity-60 mix-blend-multiply"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-teal-400/20 rounded-full blur-3xl opacity-60 mix-blend-multiply"></div>
      </div>

      <div className="max-w-[1000px] w-full mx-4 relative z-10 flex flex-col md:flex-row bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 min-h-[620px]">
        
        {/* Left Side: Brand Panel */}
        <div className="w-full md:w-5/12 bg-gradient-to-br from-[#0B6B3A] via-[#16A34A] to-emerald-500 p-10 text-white flex flex-col justify-between relative overflow-hidden hidden md:flex">
          
          <div className="absolute inset-0 opacity-10 mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="relative z-10"
          >
            <div className="flex items-center gap-3 mb-10">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <Leaf className="h-8 w-8 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight">AAZHYORIN</span>
            </div>

            <h1 className="text-3xl font-bold mb-4 leading-tight">
              Manage Cleantech Operations with Intelligence.
            </h1>
            <p className="text-emerald-100 text-sm mb-6 leading-relaxed font-light">
              Access the centralized portal to oversee cylinder logistics, monitor environmental impact, and streamline customer satisfaction.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="relative z-10 space-y-3"
          >
            <div className="flex items-center gap-3 text-xs font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              <span>Real-time Logistics Tracking</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              <span>Advanced Analytics & Reporting</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              <span>Secure Role-based Access</span>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-7/12 p-8 md:p-12 flex flex-col justify-center bg-white relative">
          
          <div className="md:hidden flex items-center gap-2 mb-6 justify-center">
             <div className="bg-emerald-100 p-2 rounded-xl">
                <Leaf className="h-6 w-6 text-emerald-600" />
              </div>
              <span className="text-xl font-black tracking-tight text-slate-800">AAZHYORIN</span>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-2xl font-black text-slate-800 mb-1">Welcome Back</h2>
            <p className="text-xs text-slate-500 mb-6">Sign in to your administrator account</p>

            {error && (
              <div className="bg-rose-50 border border-rose-100 text-rose-700 px-4 py-3 rounded-2xl text-[11px] font-semibold mb-6 flex items-start gap-2.5 shadow-sm">
                <svg className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Email Address / Username</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-xs"
                    placeholder="admin@aazhyorin.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 block">Password</label>
                  <a href="#" onClick={(e) => { e.preventDefault(); alert('Please contact the system administrator to reset your credentials.'); }} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors">
                    Forgot password?
                  </a>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-600 transition-colors">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold text-xs"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded cursor-pointer transition-colors"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-xs font-medium text-slate-600 cursor-pointer">
                    Remember me
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#16A34A] hover:bg-[#15803d] text-white py-3 rounded-xl font-bold shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed group cursor-pointer text-xs mt-2"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Authenticating...
                  </span>
                ) : (
                  <>
                    Sign In to Dashboard
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
            
            <p className="mt-6 text-center text-[10px] text-slate-400 font-medium">
              AAZHYORIN Cleantech Admin System v2.4 | Protected by Enterprise SSL
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
