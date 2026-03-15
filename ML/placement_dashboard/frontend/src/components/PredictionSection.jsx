import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Target, TrendingUp, AlertCircle, CheckCircle2, ChevronRight, Activity, BookOpen, Presentation, Brain } from 'lucide-react';

const ScoreRing = ({ score = 0, label, colorClass }) => {
    const radius = 40;
    const circ = 2 * Math.PI * radius;
    const safeScore = Math.min(Math.max(Number(score) || 0, 0), 100);
    const progress = ((100 - safeScore) / 100) * circ;

    return (
        <div className="relative flex flex-col items-center">
            <div className="relative w-28 h-28 flex items-center justify-center mb-2">
                <svg viewBox="0 0 100 100" className="absolute w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r={radius} fill="none" stroke="#f0f0f0" strokeWidth="8" />
                    <circle
                        cx="50" cy="50" r={radius}
                        fill="none" className={`stroke-current ${colorClass}`} strokeWidth="8"
                        strokeDasharray={circ}
                        strokeDashoffset={isNaN(progress) ? circ : progress}
                        strokeLinecap="round"
                        style={{ transition: "stroke-dashoffset 1s ease-out" }}
                    />
                </svg>
                <div className="flex flex-col items-center pt-1">
                    <span className="text-2xl font-black leading-none">{safeScore}</span>
                    <span className="text-[10px] font-bold text-accents-4 uppercase">%</span>
                </div>
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-center">{label}</span>
        </div>
    );
};

const ProgressBar = ({ label, score = 0, icon: Icon }) => {
    const safeScore = Math.min(Math.max(Number(score) || 0, 0), 100);
    return (
        <div className="mb-5">
            <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold flex items-center gap-2"><Icon size={16} className="text-accents-4" /> {label}</span>
                <span className="text-xs font-bold">{Math.round(safeScore)}/100</span>
            </div>
            <div className="w-full bg-accents-2 h-2.5 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${safeScore >= 70 ? 'bg-green-500' : safeScore >= 50 ? 'bg-yellow-400' : 'bg-red-500'}`}
                    style={{ width: `${safeScore}%` }}
                />
            </div>
        </div>
    );
};

const PredictionSection = ({ user }) => {
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const calculateReadiness = async () => {
        if (!user) {
            setError('User profile not found. Please log in again.');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const data = await api.getPrediction(user);
            setResult(data);
        } catch (err) {
            console.error('Prediction Error:', err);
            setError(err.message || 'Analysis failed.');
        } finally {
            setIsLoading(false);
        }
    };

    // Auto-calculate on initial load if we have a user
    useEffect(() => {
        if (user) {
            calculateReadiness();
        }
    }, [user]);

    const getStatusColor = (status) => {
        const s = String(status || '').toLowerCase();
        if (s.includes('highly')) return 'text-green-600 bg-green-50 border-green-200';
        if (s.includes('ready')) return 'text-blue-600 bg-blue-50 border-blue-200';
        if (s.includes('improvement')) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    if (error) {
        return (
            <div className="space-y-8 max-w-4xl mx-auto py-10">
                <div className="p-8 bg-red-50 border border-red-200 rounded-2xl text-center">
                    <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
                    <h3 className="text-xl font-black text-red-900 mb-2">Analysis Failed</h3>
                    <p className="text-red-700 font-medium mb-6">{error}</p>
                    <button
                        onClick={calculateReadiness}
                        className="btn-primary py-3 px-8 uppercase tracking-widest font-bold text-sm"
                    >
                        Retry Analysis
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-12 max-w-6xl animate-in fade-in slide-in-from-bottom-4">
            <header className="flex justify-between items-end border-b border-accents-2 pb-6">
                <div>
                    <h2 className="text-4xl font-black tracking-tighter">Placement Predictor</h2>
                    <p className="text-accents-5 mt-2">Comprehensive profile analysis to determine your holistic placement readiness.</p>
                </div>
                <button
                    onClick={calculateReadiness}
                    disabled={isLoading}
                    className="btn-primary py-2.5 px-6 uppercase tracking-widest text-xs font-bold disabled:opacity-50 flex items-center gap-2"
                >
                    {isLoading ? 'Analyzing Profile...' : 'Recalculate Readiness'}
                </button>
            </header>

            {isLoading && !result && (
                <div className="py-20 text-center animate-pulse">
                    <div className="w-16 h-16 border-4 border-accents-2 border-t-black rounded-full animate-spin mx-auto mb-4" />
                    <p className="font-bold text-accents-5 uppercase tracking-widest text-xs">Running AI Models against Profile...</p>
                </div>
            )}

            {!isLoading && result && (
                <div className="space-y-10">
                    {/* Top Stats Row */}
                    <div className="grid lg:grid-cols-3 gap-6">

                        {/* Overall Readiness Box */}
                        <div className={`col-span-1 border rounded-2xl p-8 flex flex-col items-center justify-center text-center ${getStatusColor(result?.status)}`}>
                            <p className="text-xs uppercase font-black tracking-widest mb-4 opacity-80">Readiness Status</p>
                            <ScoreRing
                                score={result?.readiness_pct || 0}
                                label="Overall Score"
                                colorClass="fill-transparent"
                            />
                            <h3 className="text-2xl font-black mt-4">{result?.status || 'Calculated'}</h3>
                        </div>

                        {/* Secondary Metrics */}
                        <div className="col-span-2 grid grid-cols-2 gap-6">
                            <div className="border border-accents-2 rounded-2xl p-8 bg-white flex flex-col justify-center">
                                <p className="text-xs uppercase font-bold tracking-widest text-accents-4 mb-2 flex items-center gap-2">
                                    <Target size={14} /> AI Base Probability
                                </p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-6xl font-black tracking-tighter">{result?.probability || 0}</span>
                                    <span className="text-xl font-bold text-accents-4">%</span>
                                </div>
                                <p className="text-sm text-accents-5 mt-2 font-medium leading-relaxed">Likelihood of placement based purely on historical dataset ML model.</p>
                            </div>

                            <div className="border border-accents-2 rounded-2xl p-8 bg-white flex flex-col justify-center items-center text-center">
                                <p className="text-xs uppercase font-bold tracking-widest text-accents-4 mb-4">ML Decision</p>
                                {result?.placed ? (
                                    <div className="text-green-600 flex flex-col items-center">
                                        <CheckCircle2 size={48} className="mb-3" />
                                        <span className="text-2xl font-black">Placed</span>
                                    </div>
                                ) : (
                                    <div className="text-red-500 flex flex-col items-center">
                                        <AlertCircle size={48} className="mb-3" />
                                        <span className="text-2xl font-black">Not Placed</span>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* Breakdown & Action Plan Split */}
                    <div className="grid lg:grid-cols-2 gap-10">

                        {/* Breakdown Panel */}
                        <div className="border border-accents-2 rounded-2xl p-8 bg-white shadow-sm">
                            <h3 className="text-sm uppercase font-black tracking-widest mb-6 border-b border-accents-2 pb-4">Category Breakdown</h3>

                            <ProgressBar label="Academics (CGPA)" score={result?.scores?.cgpa_norm} icon={BookOpen} />
                            <ProgressBar label="Technical Skills" score={result?.scores?.tech_score} icon={Brain} />
                            <ProgressBar label="Coding Practice" score={result?.scores?.coding_practice} icon={Activity} />
                            <ProgressBar label="Projects & Internships" score={result?.scores?.exp_norm} icon={Target} />
                            <ProgressBar label="Communication Skills" score={result?.scores?.comm_score} icon={Presentation} />

                            <div className="mt-8 pt-6 border-t border-accents-2 text-[10px] font-bold uppercase tracking-widest text-accents-4">
                                <p>Weights: CGPA (30%), Tech (25%), Practice (20%), Exp (15%), Comm (10%)</p>
                            </div>
                        </div>

                        {/* Gaps & Recommendations Panel */}
                        <div className="border border-accents-2 rounded-2xl overflow-hidden flex flex-col shadow-sm">
                            {/* Gaps Area */}
                            <div className="p-8 bg-red-50 border-b border-red-100 flex-1">
                                <h3 className="text-sm uppercase font-black tracking-widest mb-4 flex items-center gap-2 text-red-800">
                                    <AlertCircle size={16} /> Detected Weak Areas
                                </h3>
                                {result?.gaps?.length > 0 ? (
                                    <ul className="space-y-3">
                                        {result.gaps.map((gap, i) => (
                                            <li key={i} className="flex items-start gap-3 text-sm font-bold text-red-900">
                                                <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                                                <span>{gap}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-red-600 font-bold">Your profile follows top-tier placement benchmarks.</p>
                                )}
                            </div>

                            {/* Suggestions Area */}
                            <div className="p-8 bg-blue-50 flex-1">
                                <h3 className="text-sm uppercase font-black tracking-widest mb-4 flex items-center gap-2 text-blue-800">
                                    <TrendingUp size={16} /> AI Action Plan
                                </h3>
                                <ul className="space-y-4">
                                    {result?.suggestions?.map((suggestion, i) => (
                                        <li key={i} className="flex items-start gap-3 bg-white p-4 rounded-xl shadow-sm border border-blue-100">
                                            <div className="bg-blue-100 p-1.5 rounded-lg shrink-0 mt-0.5">
                                                <ChevronRight size={14} className="text-blue-700" />
                                            </div>
                                            <span className="text-xs font-black text-blue-900 leading-snug">{suggestion}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default PredictionSection;
