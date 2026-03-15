import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Briefcase, MapPin, DollarSign, CheckCircle2, XCircle, AlertCircle, ChevronRight } from 'lucide-react';

const DOMAINS = ["All", "Software Engineering", "Data Science", "Web Development", "Machine Learning"];

const STATUS_CONFIG = {
    "Eligible": {
        badge: "bg-green-100 text-green-800 border-green-300",
        panelHeader: "bg-green-500",
        icon: <CheckCircle2 className="text-green-500" size={24} />
    },
    "Partially Eligible": {
        badge: "bg-yellow-100 text-yellow-800 border-yellow-300",
        panelHeader: "bg-yellow-400",
        icon: <AlertCircle className="text-yellow-500" size={24} />
    },
    "Not Eligible": {
        badge: "bg-red-100 text-red-800 border-red-300",
        panelHeader: "bg-red-500",
        icon: <XCircle className="text-red-500" size={24} />
    },
};

const ScoreRing = ({ score, size = 16, strokeWidth = 6 }) => {
    const radius = size * 1.75;
    const circ = 2 * Math.PI * radius;
    const progress = ((100 - score) / 100) * circ;
    const color = score >= 75 ? "#22c55e" : score >= 50 ? "#facc15" : "#ef4444";
    const viewBoxSize = size * 4.5;

    return (
        <div className="relative shrink-0 flex items-center justify-center" style={{ width: viewBoxSize, height: viewBoxSize }}>
            <svg viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} className="absolute w-full h-full -rotate-90">
                <circle cx={viewBoxSize / 2} cy={viewBoxSize / 2} r={radius} fill="none" stroke="#f0f0f0" strokeWidth={strokeWidth} />
                <circle
                    cx={viewBoxSize / 2} cy={viewBoxSize / 2} r={radius}
                    fill="none" stroke={color} strokeWidth={strokeWidth}
                    strokeDasharray={circ}
                    strokeDashoffset={progress}
                    strokeLinecap="round"
                    style={{ transition: "stroke-dashoffset 0.8s ease" }}
                />
            </svg>
            <span className="font-black" style={{ fontSize: size * 1.2 }}>{score}%</span>
        </div>
    );
};

const JobEligibilitySection = ({ user }) => {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [domainFilter, setDomainFilter] = useState("All");
    const [locationFilter, setLocationFilter] = useState("");
    const [companyFilter, setCompanyFilter] = useState("");
    const [skillFilter, setSkillFilter] = useState("");

    const fetchEligibility = async (overrides = {}) => {
        if (!user) return;
        setIsLoading(true);
        setError("");
        const skills = user.technical_skills?.programming_languages || [];
        try {
            const data = await api.getJobRecommendations(skills);
            const enrichedJobs = data.map((job, idx) => ({
                id: idx,
                ...job,
                role: job.title,
                status: "Eligible",
                score: parseInt(job.match),
                min_cgpa: 7.0,
                min_10th: 75,
                min_12th: 75,
                required_skills: skills,
                salary: "12-18 LPA",
                gaps: [],
                suggestions: ["You're a great fit for this role!"]
            }));
            setJobs(enrichedJobs);
            if (enrichedJobs.length > 0) setSelectedJob(enrichedJobs[0]);
        } catch (e) {
            setError("Failed to fetch jobs.");
        } finally {
            setIsLoading(false);
        }
    };

    const clearFilters = () => {
        setDomainFilter("All");
        setLocationFilter("");
        setCompanyFilter("");
        setSkillFilter("");
        fetchEligibility({ domain: "", location: "", company: "", skill: "" });
    };

    useEffect(() => { fetchEligibility({ domain: "", location: "", company: "", skill: "" }); }, [user]);

    // Extract student profile data safely
    const basicInfo = user?.basic_profile || {};
    const studentCGPA = basicInfo.cgpa || 0;
    const student10th = basicInfo.marks_10th || 0;
    const student12th = basicInfo.marks_12th || 0;
    const techSkills = user?.technical_skills?.programming_languages || [];
    const formattedTechSkills = techSkills.map(s => s.toLowerCase());

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 h-full flex flex-col">
            <header className="border-b border-accents-2 pb-6 shrink-0">
                <h2 className="text-4xl font-black tracking-tighter">Job Eligibility Matcher</h2>
                <p className="text-accents-5 mt-2">Browse opportunities and instantly see how your academic profile measures up.</p>
            </header>

            {/* Filters Row */}
            <div className="flex flex-wrap gap-4 shrink-0 bg-accents-1 p-4 rounded-xl border border-accents-2">
                <select
                    value={domainFilter}
                    onChange={(e) => setDomainFilter(e.target.value)}
                    className="border border-accents-2 rounded-lg px-3 py-2 text-sm focus:border-black focus:outline-none bg-white min-w-[160px]"
                >
                    {DOMAINS.map((d) => <option key={d}>{d}</option>)}
                </select>
                <input
                    type="text"
                    placeholder="Location (e.g. Bangalore)"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="border border-accents-2 rounded-lg px-3 py-2 text-sm focus:border-black focus:outline-none bg-white flex-1 min-w-[140px]"
                />
                <input
                    type="text"
                    placeholder="Company"
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="border border-accents-2 rounded-lg px-3 py-2 text-sm focus:border-black focus:outline-none bg-white flex-1 min-w-[140px]"
                />
                <div className="flex gap-2">
                    <button onClick={() => fetchEligibility()} className="btn-primary px-6 py-2 text-sm font-bold">
                        {isLoading ? "Wait..." : "Search"}
                    </button>
                    <button onClick={clearFilters} className="px-4 py-2 text-sm font-bold text-accents-5 hover:text-black transition-colors">
                        Clear
                    </button>
                </div>
            </div>

            {error && <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 font-bold shrink-0">{error}</div>}

            <div className="flex gap-8 flex-1 min-h-[600px]">
                {/* ── Left Pane: Job List ── */}
                <div className="w-1/2 flex flex-col border border-accents-2 rounded-2xl overflow-hidden bg-white shrink-0 shadow-sm relative">
                    <div className="p-4 bg-accents-1 border-b border-accents-2 flex justify-between items-center sticky top-0 z-10">
                        <h3 className="font-bold text-sm uppercase tracking-widest text-accents-5">Available Roles</h3>
                        <span className="text-xs font-bold bg-white px-2 py-1 rounded border border-accents-2">{jobs.length} found</span>
                    </div>

                    <div className="overflow-y-auto flex-1 p-2 space-y-2">
                        {isLoading ? (
                            <div className="p-10 text-center text-accents-4 animate-pulse">Loading roles...</div>
                        ) : jobs.length > 0 ? (
                            jobs.map((job) => {
                                const isSelected = selectedJob?.id === job.id;
                                const cfg = STATUS_CONFIG[job.status] || STATUS_CONFIG["Not Eligible"];

                                return (
                                    <div
                                        key={job.id}
                                        onClick={() => setSelectedJob(job)}
                                        className={`p-4 rounded-xl cursor-pointer border-2 transition-all duration-200 ${isSelected
                                                ? 'border-black bg-accents-1 shadow-md'
                                                : 'border-transparent hover:border-accents-2 hover:bg-accents-1'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="font-black text-lg">{job.company}</h4>
                                                <p className="text-sm font-medium text-accents-6">{job.role}</p>
                                            </div>
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${cfg.badge} shadow-sm shrink-0 whitespace-nowrap`}>
                                                {job.status}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-accents-5 mt-3 mb-4">
                                            <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                                            <span className="flex items-center gap-1"><DollarSign size={12} /> {job.salary}</span>
                                        </div>

                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                            {job.required_skills.slice(0, 3).map(s => (
                                                <span key={s} className="px-2 py-0.5 bg-white border border-accents-2 text-[10px] font-bold rounded-md">{s}</span>
                                            ))}
                                            {job.required_skills.length > 3 && (
                                                <span className="px-2 py-0.5 bg-transparent text-accents-4 text-[10px] font-bold">+{job.required_skills.length - 3}</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="p-10 text-center text-accents-4">No jobs matched your criteria.</div>
                        )}
                    </div>
                </div>

                {/* ── Right Pane: Eligibility Panel ── */}
                <div className="w-1/2 flex flex-col shrink-0">
                    {selectedJob ? (() => {
                        const sJob = selectedJob;
                        const cfg = STATUS_CONFIG[sJob.status] || STATUS_CONFIG["Not Eligible"];
                        return (
                            <div className="border border-accents-2 rounded-2xl flex flex-col h-full bg-white shadow-lg overflow-hidden animate-in fade-in slide-in-from-right-4">
                                <div className={`h-2 ${cfg.panelHeader} w-full`} />

                                <div className="p-8 flex-1 overflow-y-auto">
                                    <div className="flex justify-between items-start mb-6 border-b border-accents-2 pb-6">
                                        <div>
                                            <p className="text-xs uppercase font-bold tracking-widest text-accents-4 mb-2">Eligibility Report</p>
                                            <h3 className="text-3xl font-black leading-tight">{sJob.company}</h3>
                                            <p className="text-lg font-medium text-accents-5 flex items-center gap-2 mt-1">
                                                <Briefcase size={18} /> {sJob.role}
                                            </p>
                                        </div>
                                        <div className="flex flex-col items-center">
                                            <ScoreRing score={sJob.score} size={18} />
                                            <p className="text-[10px] uppercase font-bold text-accents-4 mt-2">Match Score</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 mb-8 bg-accents-1 p-4 rounded-xl border border-accents-2">
                                        {cfg.icon}
                                        <span className="text-lg font-black">{sJob.status}</span>
                                    </div>

                                    <div className="space-y-6">
                                        <h4 className="text-sm uppercase tracking-widest font-bold border-b border-black pb-2">Academic Match</h4>

                                        <div className="grid grid-cols-3 gap-4">
                                            {/* CGPA Card */}
                                            <div className="p-4 rounded-xl border border-accents-2 flex flex-col items-center justify-center text-center">
                                                <p className="text-xs font-bold text-accents-4 uppercase tracking-widest mb-2">CGPA</p>
                                                <div className="flex items-baseline gap-1">
                                                    <span className={`text-2xl font-black ${studentCGPA >= sJob.min_cgpa ? 'text-green-600' : 'text-error'}`}>{studentCGPA}</span>
                                                    <span className="text-xs text-accents-4 font-bold">/ {sJob.min_cgpa} Req</span>
                                                </div>
                                            </div>

                                            {/* 12th Marks Card */}
                                            <div className="p-4 rounded-xl border border-accents-2 flex flex-col items-center justify-center text-center">
                                                <p className="text-xs font-bold text-accents-4 uppercase tracking-widest mb-2">12th Marks</p>
                                                <div className="flex items-baseline gap-1">
                                                    <span className={`text-2xl font-black ${student12th >= sJob.min_12th ? 'text-green-600' : 'text-error'}`}>{student12th}%</span>
                                                    <span className="text-xs text-accents-4 font-bold">/ {sJob.min_12th}%</span>
                                                </div>
                                            </div>

                                            {/* 10th Marks Card */}
                                            <div className="p-4 rounded-xl border border-accents-2 flex flex-col items-center justify-center text-center">
                                                <p className="text-xs font-bold text-accents-4 uppercase tracking-widest mb-2">10th Marks</p>
                                                <div className="flex items-baseline gap-1">
                                                    <span className={`text-2xl font-black ${student10th >= sJob.min_10th ? 'text-green-600' : 'text-error'}`}>{student10th}%</span>
                                                    <span className="text-xs text-accents-4 font-bold">/ {sJob.min_10th}%</span>
                                                </div>
                                            </div>
                                        </div>

                                        <h4 className="text-sm uppercase tracking-widest font-bold border-b border-black pb-2 mt-8">Technical Skills Match</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {sJob.required_skills.map(skill => {
                                                const hasSkill = formattedTechSkills.includes(skill.toLowerCase());
                                                return (
                                                    <span key={skill} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${hasSkill ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
                                                        }`}>
                                                        {hasSkill ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                                        {skill}
                                                    </span>
                                                )
                                            })}
                                        </div>

                                        {(sJob.gaps?.length > 0 || sJob.suggestions?.length > 0) && (
                                            <div className="mt-8">
                                                <h4 className="text-sm uppercase tracking-widest font-bold border-b border-black pb-2 mb-4">Gaps & Recommendations</h4>

                                                {sJob.gaps?.length > 0 && (
                                                    <div className="mb-4 space-y-2">
                                                        <p className="text-xs font-bold text-error uppercase tracking-widest mb-2">Missing Criteria</p>
                                                        {sJob.gaps.map((g, i) => (
                                                            <div key={i} className="flex items-start gap-2 text-sm bg-error/5 border border-error/10 p-3 rounded-lg text-error/90 font-medium">
                                                                <XCircle size={16} className="shrink-0 mt-0.5" />
                                                                <span>{g}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {sJob.suggestions?.length > 0 && (
                                                    <div className="space-y-2">
                                                        <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2 mt-4">AI Suggestions</p>
                                                        {sJob.suggestions.map((s, i) => (
                                                            <div key={i} className="flex items-start gap-2 text-sm bg-blue-50 border border-blue-100 p-3 rounded-lg text-blue-800 font-medium">
                                                                <ChevronRight size={16} className="shrink-0 mt-0.5" />
                                                                <span>{s}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })() : (
                        <div className="border border-accents-2 border-dashed rounded-2xl flex items-center justify-center p-12 text-center bg-accents-1 h-full">
                            <div className="text-accents-4">
                                <Briefcase size={48} className="mx-auto mb-4 opacity-50" />
                                <p className="font-bold text-lg">Select a job</p>
                                <p className="text-sm">Click a job on the left to view deep eligibility analysis.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default JobEligibilitySection;
