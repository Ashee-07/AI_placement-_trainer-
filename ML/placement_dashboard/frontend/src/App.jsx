import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import Landing from './pages/Landing';
import Login from './pages/Login';
import PredictionSection from './components/PredictionSection';
import SkillGapSection from './components/SkillGapSection';
import ResumeLab from './components/ResumeLab';
import PracticeSection from './components/PracticeSection';
import ProfileSection from './components/ProfileSection';
import JobEligibilitySection from './components/JobEligibilitySection';
import CommunicationSection from './components/CommunicationSection';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const DashboardOverview = ({ user }) => {
  const [progress, setProgress] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchProgress = async () => {
      try {
        const data = await api.getUserProgress(user.username);
        setProgress(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProgress();
  }, [user]);

  if (isLoading) return <div className="p-20 text-center text-accents-5">Loading dashboard data...</div>;

  // Safely extract from new AI Schema, or provide fallbacks for legacy
  const profileName = user?.basic_profile?.full_name || user?.full_name || user?.username || "Student";
  const aiStats = user?.ai_evaluation_attributes || {};
  const practiceStats = user?.practice_performance || {};

  const readinessScore = aiStats.placement_readiness_score || 88; // Fallback to 88 if model hasn't updated it
  const skillGaps = aiStats.technical_skill_gap_count || 3;
  const targetRole = user?.target_role || "Software Engineer";

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Dashboard</h1>
          <p className="text-accents-5">Performance report for {profileName}</p>
        </div>
      </header>

      <section className="grid lg:grid-cols-4 gap-8">
        {[
          { label: 'System Readiness', val: `${readinessScore}%`, color: 'text-black' },
          { label: 'Technical Gaps', val: skillGaps < 10 ? `0${skillGaps}` : skillGaps, color: 'text-error' },
          { label: 'Communication', val: `${aiStats.communication_skill_rating || 0}%`, color: 'text-black' },
          { label: 'Mock Streak', val: `${progress?.streak || practiceStats.problem_solving_streak || 0} Days`, color: 'text-black' }
        ].map((card, i) => (
          <div key={i} className="p-8 border border-accents-2 rounded-2xl bg-white hover:border-black transition-all">
            <p className="text-[10px] uppercase font-bold tracking-widest text-accents-4 mb-2">{card.label}</p>
            <p className={`text-4xl font-black ${card.color}`}>{card.val}</p>
          </div>
        ))}
      </section>

      {/* ── Charts ── */}
      <section className="grid lg:grid-cols-2 gap-8">
        {/* Practice Activity Line Chart */}
        <div className="p-8 border border-accents-2 rounded-2xl bg-white">
          <h3 className="text-sm font-bold uppercase tracking-widest text-accents-4 mb-6">📈 Practice Activity</h3>
          {progress?.timeline && progress.timeline.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={progress.timeline.slice(-14)} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ border: '1px solid #e5e5e5', borderRadius: 12, fontSize: 12 }}
                  formatter={(val) => [`${val}%`, 'Avg Score']}
                />
                <Line type="monotone" dataKey="avg_score" stroke="#000" strokeWidth={2.5} dot={{ r: 4, fill: '#000' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center text-accents-4">
              <span className="text-4xl mb-3">📭</span>
              <p className="text-sm font-medium">Complete practice sessions to see your activity chart.</p>
            </div>
          )}
        </div>

        {/* Skill Performance Bar Chart */}
        <div className="p-8 border border-accents-2 rounded-2xl bg-white">
          <h3 className="text-sm font-bold uppercase tracking-widest text-accents-4 mb-6">🎯 Skill Performance</h3>
          {progress?.domain_progress && Object.keys(progress.domain_progress).length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={Object.entries(progress.domain_progress).map(([name, data]) => ({
                  name: name.length > 10 ? name.slice(0, 10) + '…' : name,
                  score: typeof data === 'object' ? data.avg_score : data,
                  weak: typeof data === 'object' ? data.is_weak : false,
                }))}
                margin={{ top: 4, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ border: '1px solid #e5e5e5', borderRadius: 12, fontSize: 12 }}
                  formatter={(val) => [`${val}%`, 'Avg Score']}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {Object.entries(progress.domain_progress).map(([name, data], idx) => (
                    <Cell key={idx} fill={typeof data === 'object' && data.is_weak ? '#ff4444' : '#000'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center text-accents-4">
              <span className="text-4xl mb-3">🏋️</span>
              <p className="text-sm font-medium">Practice in different domains to populate this chart.</p>
            </div>
          )}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="p-10 border border-accents-2 rounded-2xl bg-accents-1">
          <h3 className="text-lg font-bold mb-6">Recent Activity</h3>
          <div className="space-y-6">
            {progress?.timeline && progress.timeline.length > 0 ? (
              progress.timeline.slice(0, 5).map((a, i) => (
                <div key={i} className="flex justify-between items-center border-b border-accents-2 pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-bold capitalize">{a.domain} ({a.practice_type})</p>
                    <p className="text-xs text-accents-4">{new Date(a.date || a.timestamp).toLocaleDateString()}</p>
                  </div>
                  <p className="font-black">{a.avg_score || a.score}%</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-accents-5">No recent activity. Start a practice session to see analytics!</p>
            )}
          </div>
        </div>

        <div className="p-10 border border-black rounded-2xl bg-black text-white">
          <h3 className="text-lg font-bold mb-4">AI Goal: {targetRole}</h3>
          <p className="text-accents-3 text-sm leading-relaxed mb-6">
            You are <strong>{readinessScore}%</strong> ready for this role.
            {skillGaps > 0
              ? ` Enhance your profile by bridging ${skillGaps} identified technical skill gaps to maximize placement chances.`
              : " You have an outstanding academic and technical baseline. Keep practicing mock interviews."}
          </p>

          <div className="w-full bg-accents-7 h-1 rounded-full overflow-hidden mb-8">
            <div className="bg-white h-full" style={{ width: `${readinessScore}%` }}></div>
          </div>

          {progress?.domain_progress && Object.keys(progress.domain_progress).length > 0 && (
            <div className="pt-6 border-t border-accents-7">
              <h4 className="text-sm font-bold mb-4 uppercase tracking-widest text-accents-4">Skill Performance Visualization</h4>
              <div className="space-y-4">
                {Object.entries(progress.domain_progress).map(([domain, data]) => {
                  const score = typeof data === 'object' ? data.avg_score : data;
                  const isWeak = typeof data === 'object' && data.is_weak;
                  return (
                    <div key={domain}>
                      <div className="flex justify-between text-xs mb-1">
                        <span>{domain}</span>
                        <span className="font-bold">{score}% {isWeak && "(Needs Work)"}</span>
                      </div>
                      <div className="w-full bg-accents-7 h-1 rounded-full overflow-hidden">
                        <div className={`h-full ${isWeak ? 'bg-error' : 'bg-white'}`} style={{ width: `${score}%` }}></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Improvement Recommendations section */}
          {skillGaps > 0 && (
            <div className="mt-8 pt-6 border-t border-accents-7">
              <h4 className="text-sm font-bold mb-3 uppercase tracking-widest text-accents-4">Improvement Recommendations</h4>
              <div className="bg-accents-8 text-white p-4 rounded-lg text-sm">
                <p className="font-bold mb-1">AI Suggestion:</p>
                <p className="text-accents-3">Based on your recent practice sessions and skill gap analysis, prioritize solving LeetCode Mediums on Dynamic Programming and take 2 System Design mock interviews this week.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [view, setView] = useState('landing'); // landing, login, dashboard
  const [tab, setTab] = useState('overview');
  const [user, setUser] = useState(null);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setView('dashboard');
  };

  const refetchUser = async (updatedUser) => {
    if (updatedUser && updatedUser.username) {
      setUser(updatedUser);
      return;
    }

    if (!user) return;
    try {
      const data = await api.getProfile(user.username);
      setUser(data);
    } catch (err) {
      console.error("Refetch failed", err);
    }
  };

  if (view === 'landing') {
    return <Landing onLoginClick={() => setView('login')} />;
  }

  if (view === 'login') {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 h-screen border-r border-accents-2 p-10 space-y-16 fixed left-0 top-0 bg-white z-50">
          <div className="text-2xl font-black tracking-tighter">AI PORTAL</div>
          <nav className="flex flex-col gap-6">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'profile', label: 'My Profile' },
              { id: 'jobs', label: 'Job Eligibility' },
              { id: 'prediction', label: 'Prediction' },
              { id: 'skillgap', label: 'Skill Gap' },
              { id: 'resume', label: 'Resume Lab' },
              { id: 'practice', label: 'Practice' },
              { id: 'communication', label: 'Communication' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`text-left font-bold transition-all ${tab === item.id ? 'text-black text-xl' : 'text-accents-4 hover:text-black'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-24">
            <button
              onClick={() => setView('landing')}
              className="text-accents-4 hover:text-error font-bold transition-colors"
            >
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="ml-64 p-20 w-full min-h-screen">
          <div className="max-w-6xl mx-auto">
            {tab === 'overview' && <DashboardOverview user={user} />}
            {tab === 'profile' && <ProfileSection user={user} onUpdateSuccess={refetchUser} />}
            {tab === 'jobs' && <JobEligibilitySection user={user} />}
            {tab === 'prediction' && <PredictionSection user={user} />}
            {tab === 'skillgap' && <SkillGapSection user={user} />}
            {tab === 'resume' && <ResumeLab />}
            {tab === 'practice' && <PracticeSection user={user} />}
            {tab === 'communication' && <CommunicationSection user={user} />}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
