import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { apiRequest } from '../services/api.js';
import { Sparkles, ChevronDown, Shield, Code, Trophy, Check } from 'lucide-react';

export const DemoSwitcher: React.FC = () => {
  const { user, login } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const personas = [
    {
      id: 'admin',
      name: 'Demo Admin',
      role: 'Administrator',
      desc: 'Access admin panel, judge queue & rejudging',
      rating: 2400,
      icon: Shield,
      color: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
    },
    {
      id: 'setter',
      name: 'Demo Problem Setter',
      role: 'Setter',
      desc: 'Create problems, write checkers & testcases',
      rating: 2100,
      icon: Code,
      color: 'text-purple-400 bg-purple-400/10 border-purple-400/30',
    },
    {
      id: 'contestant',
      name: 'Demo Candidate Master',
      role: 'Contestant',
      desc: 'Participate in rated contests, submit solutions',
      rating: 1950,
      icon: Trophy,
      color: 'text-sky-400 bg-sky-400/10 border-sky-400/30',
    },
  ];

  const handleSelect = async (personaId: string) => {
    setLoading(true);
    setIsOpen(false);
    try {
      const data = await apiRequest('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ persona: personaId }),
      });
      if (data.success && data.accessToken) {
        if (data.refreshToken) {
          localStorage.setItem('dagna_refresh_token', data.refreshToken);
        }
        login(data.accessToken, data.user);
      }
    } catch (err: any) {
      console.error('Demo login error:', err);
      alert('Demo login failed: ' + (err.message || 'Server error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={loading}
        className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-500/20 via-sky-500/20 to-purple-500/20 hover:from-amber-500/30 hover:to-purple-500/30 border border-sky-500/40 text-sky-200 text-xs font-semibold px-2.5 py-1 rounded-md transition shadow-sm"
        title="1-Click Demo Persona Switcher (For Portfolio Reviewers)"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span>{loading ? 'Switching...' : 'Demo Login'}</span>
        <ChevronDown className="w-3 h-3 text-slate-400" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl p-2 z-50 space-y-1 backdrop-blur-xl">
            <div className="px-2.5 py-1.5 text-[11px] font-mono text-slate-400 border-b border-slate-800 flex items-center justify-between">
              <span>EXPLORE AS RECRUITER</span>
              <span className="text-amber-400 font-bold">1-Click</span>
            </div>

            {personas.map((p) => {
              const Icon = p.icon;
              const isCurrent = user?.role === (p.id === 'contestant' ? 'user' : p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelect(p.id)}
                  className={`w-full text-left p-2 rounded-lg flex items-start space-x-2.5 transition hover:bg-slate-800 ${
                    isCurrent ? 'bg-slate-800/80 ring-1 ring-sky-500/40' : ''
                  }`}
                >
                  <div className={`p-1.5 rounded-md border ${p.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white truncate">{p.name}</span>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{p.desc}</p>
                    <div className="flex items-center space-x-2 mt-1 font-mono text-[10px]">
                      <span className="text-slate-500">{p.role}</span>
                      <span className="text-sky-400 font-bold">Rating: {p.rating}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
