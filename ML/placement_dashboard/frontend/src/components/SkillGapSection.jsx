import React, { useState, useEffect } from 'react';
import { Target, Zap, TrendingUp, AlertTriangle, BookOpen, CheckCircle2, BrainCircuit, Activity, Award } from 'lucide-react';

const SkillGapSection = ({ user }) => {
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!user) return;
        const analyzeProfile = async () => {
            setIsLoading(true);
            setError('');

            const basicProfile = user.basic_profile || {};
            const practiceInfo = user.practice_performance || {};
            const techSkills = user.technical_skills || {};
            const profExp = user.professional_experience || {};
            const aiStats = user.ai_evaluation_attributes || {};

            const formData = {
                cgpa: basicProfile.cgpa || 0,
                ssc_p: basicProfile.marks_10th || 0,
                hsc_p: basicProfile.marks_12th || 0,
                technical_score: practiceInfo.coding_practice_score || 0,
                communication_score: aiStats.communication_skill_rating || 0,
                soft_skills_score: aiStats.communication_skill_rating || 0, // Fallback
                projects: profExp.projects_completed || 0,
                internships: (profExp.internship_experience || []).length,
                leetcode_score: techSkills.dsa_proficiency ? techSkills.dsa_proficiency * 10 : 0,
                hackerrank_score: practiceInfo.coding_practice_score || 0,
                etest_p: practiceInfo.mock_interview_score || 0,
            };

            try {
                const res = await fetch('http://127.0.0.1:5000/api/skill-gap', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                const data = await res.json();
                if (res.ok) {
                    setResult(data);
                } else {
                    setError(data.error || 'Failed to analyze skill gaps');
                }
            } catch (err) {
                setError('Connection failed');
            } finally {
                setIsLoading(false);
            }
        };

        analyzeProfile();
    }, [user]);

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center h-96 text-accents-5">
                <BrainCircuit size={48} className="mb-4 text-accents-3" />
                <p>Please log in to view your personalized Skill Gap Analysis.</p>
            </div>
        );
    }

    return (
        <div className="space-y-12 max-w-6xl">
            <header className="flex justify-between items-end border-b border-accents-2 pb-6">
                <div>
                    <h2 className="text-4xl font-black text-black flex items-center gap-3">
                        <Target size={32} className="text-black" />
                        AI Skill Gap Analysis
                    </h2>
                    <p className="text-accents-5 mt-2 font-medium">Identify weak areas and optimize your placement readiness.</p>
                </div>
                {result && (
                    <div className="text-right">
                        <p className="text-xs uppercase font-bold text-accents-4 tracking-widest">Critical Gaps</p>
                        <p className="text-3xl font-black text-error">
                            {Object.values(result.gaps || {}).filter(g => g.gap_pct > 20).length}
                        </p>
                    </div>
                )}
            </header>

            {isLoading && (
                <div className="flex flex-col items-center justify-center p-20 text-accents-5 animate-pulse">
                    <Activity size={48} className="animate-spin mb-4" />
                    <p className="font-bold">Running ML Sensitivity Analysis on your profile...</p>
                </div>
            )}

            {error && <p className="text-error font-bold text-sm bg-error/10 p-4 rounded-xl">{error}</p>}

            {result && !isLoading && (
                <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">

                    {/* ML Category Predictions */}
                    {result.categories && (
                        <section>
                            <h3 className="text-lg font-black text-black mb-6 uppercase tracking-widest flex items-center gap-2">
                                <BrainCircuit size={20} /> AI Predicted Capabilities
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {Object.entries(result.categories).map(([catName, catData], i) => (
                                    <div key={i} className={`p-6 border rounded-2xl bg-white transition-all ${catData.status === 'Weak' ? 'border-error shadow-sm shadow-error/10' : 'border-accents-2 hover:border-black'}`}>
                                        <div className="flex justify-between items-start mb-4">
                                            <p className="text-xs font-bold uppercase tracking-widest text-accents-5">{catName}</p>
                                            <span className={`text-[10px] whitespace-nowrap font-black uppercase px-2 py-1 rounded-md tracking-wider ${catData.status === 'Strong' ? 'bg-success/10 text-success' :
                                                    catData.status === 'Average' ? 'bg-black text-white' :
                                                        'bg-error text-white'
                                                }`}>
                                                {catData.status}
                                            </span>
                                        </div>
                                        <div className="text-3xl font-black text-black mb-2">{catData.score}%</div>
                                        <div className="w-full bg-accents-1 h-1.5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${catData.status === 'Weak' ? 'bg-error' : 'bg-black'}`}
                                                style={{ width: `${catData.score}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Detected Skill Gaps */}
                        <section className="lg:col-span-2 space-y-6">
                            <h3 className="text-lg font-black text-black flex items-center gap-2 uppercase tracking-widest">
                                <AlertTriangle size={20} /> Detected Weak Areas
                            </h3>

                            {Object.keys(result.gaps || {}).length === 0 ? (
                                <div className="p-8 border border-success/30 bg-success/5 rounded-2xl flex flex-col items-center text-center">
                                    <Award size={48} className="text-success mb-4" />
                                    <h4 className="text-success font-black text-xl mb-2">No Significant Gaps Found!</h4>
                                    <p className="text-success/80 font-medium">Your profile matches or exceeds the average industry requirements for your role. Keep up the great work!</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {Object.entries(result.gaps).map(([key, g], i) => (
                                        <div key={i} className="p-6 bg-white border border-accents-2 rounded-2xl hover:border-black transition-all group">
                                            <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
                                                <div>
                                                    <h4 className="font-black text-xl text-black mb-1 flex items-center gap-2">
                                                        {g.label}
                                                        {g.gap_pct > 20 && <span className="w-2 h-2 rounded-full bg-error inline-block" title="Critical Gap"></span>}
                                                    </h4>
                                                    <p className="text-sm text-accents-5 font-medium">{g.advice}</p>
                                                </div>

                                                {g.ml_impact > 0 && (
                                                    <div className="bg-success text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 flex-shrink-0 self-start shadow-sm hover:shadow-md transition-shadow">
                                                        <TrendingUp size={14} strokeWidth={3} />
                                                        <span className="text-xs font-black tracking-wider uppercase">+{g.ml_impact}% Impact</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-6 border border-accents-2 rounded-xl p-4 bg-accents-1/50">
                                                <div className="flex justify-between items-end mb-2">
                                                    <div>
                                                        <span className="text-2xl font-black text-black">{g.student_val}</span>
                                                        <span className="text-xs text-accents-4 uppercase font-bold tracking-widest ml-2">Current</span>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-lg font-bold text-accents-5">{g.avg_val}</span>
                                                        <span className="text-xs text-accents-4 uppercase font-bold tracking-widest ml-2">Target Avg</span>
                                                    </div>
                                                </div>
                                                <div className="relative h-2 w-full bg-accents-2 rounded-full overflow-hidden">
                                                    {/* Target Indicator */}
                                                    <div
                                                        className="absolute h-full border-r-2 border-black border-dashed z-10"
                                                        style={{ left: `${Math.min(g.avg_val, 100)}%` }}
                                                    ></div>
                                                    {/* Current Level */}
                                                    <div
                                                        className={`h-full transition-all duration-1000 ${g.gap_pct > 20 ? 'bg-error' : 'bg-black'}`}
                                                        style={{ width: `${Math.min(g.student_val, 100)}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* ML Recommendations */}
                        <section className="space-y-6">
                            <h3 className="text-lg font-black text-black flex items-center gap-2 uppercase tracking-widest">
                                <Zap size={20} /> AI Action Plan
                            </h3>
                            <div className="p-8 bg-black text-white rounded-2xl shadow-xl">
                                <p className="text-sm text-accents-3 mb-6 font-medium leading-relaxed">
                                    Our ML model predicts that focusing on the following areas will drastically improve your placement readiness based on matching data points.
                                </p>

                                {result.suggestions?.length > 0 ? (
                                    <ul className="space-y-4">
                                        {result.suggestions.map((s, idx) => {
                                            const isHighImpact = s.includes('High ML Impact');
                                            // Clean up bolding markdown since we'll style it
                                            const cleanText = s.replace(/\*\*/g, '');
                                            return (
                                                <li key={idx} className={`p-4 rounded-xl border ${isHighImpact ? 'bg-white/10 border-white/20' : 'bg-transparent border-white/10'}`}>
                                                    <div className="flex items-start gap-3">
                                                        <div className={`mt-0.5 p-1 rounded-full ${isHighImpact ? 'bg-success text-white' : 'bg-accents-8 text-white'}`}>
                                                            {isHighImpact ? <TrendingUp size={12} /> : <CheckCircle2 size={12} />}
                                                        </div>
                                                        <p className="text-sm leading-relaxed font-medium text-accents-1">
                                                            {cleanText}
                                                        </p>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                ) : (
                                    <div className="bg-white/10 p-4 rounded-xl text-sm font-medium">
                                        Keep practicing across all domains to maintain your strong profile!
                                    </div>
                                )}

                                <button className="w-full mt-8 py-3 bg-white text-black font-black rounded-xl hover:bg-accents-2 transition-colors flex items-center justify-center gap-2">
                                    <BookOpen size={18} /> Take Me To Practice
                                </button>
                            </div>
                        </section>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SkillGapSection;

