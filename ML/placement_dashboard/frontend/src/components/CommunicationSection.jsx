import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
    MessageSquare,
    Mic,
    BookOpen,
    BarChart2,
    CheckCircle2,
    ArrowRight,
    Star,
    Zap,
    AlertCircle,
    FileText,
    Clock,
    RefreshCw,
    User as UserIcon,
    Users as UsersIcon
} from 'lucide-react';

const CommunicationSection = ({ user }) => {
    const [activeTab, setActiveTab] = useState('assessment');
    const [stats, setStats] = useState({
        score: 0,
        sessions: 0,
        streak: 0,
        level: 'Beginner',
        history: []
    });
    const [loading, setLoading] = useState(true);
    const [evaluation, setEvaluation] = useState(null);
    const [inputText, setInputText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState({
        id: 1,
        question: "Introduce yourself in 60 seconds. What are your key strengths?",
        type: "Self-Introduction"
    });

    useEffect(() => {
        fetchStats();
    }, [user]);

    const fetchStats = async () => {
        try {
            const data = await api.getUserProgress(user.username);
            if (data && data.comm_stats) {
                setStats(data.comm_stats);
            }
        } catch (err) {
            console.error("Failed to fetch comm stats:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!inputText.trim()) return;
        setIsSubmitting(true);
        try {
            const data = await api.evaluateInterview(inputText);
            setEvaluation({
                ...data,
                breakdown: { Clarity: 85, Technical: 80, Confidence: 90 }
            });
            fetchStats();
        } catch (err) {
            console.error("Evaluation failed:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const nextQuestion = () => {
        const questions = [
            { id: 2, question: "Why should we hire you for this role?", type: "HR Interview" },
            { id: 3, question: "Describe a time you handled a difficult situation in a team.", type: "Situational" },
            { id: 4, question: "What is your greatest professional achievement so far?", type: "Self-Introduction" },
            { id: 5, question: "How do you handle workspace disagreements?", type: "HR Interview" }
        ];
        const nextQ = questions[Math.floor(Math.random() * questions.length)];
        setCurrentQuestion(nextQ);
        setEvaluation(null);
        setInputText('');
    };

    const renderAssessment = () => (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white border border-accents-2 rounded-2xl p-6">
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <span className="px-3 py-1 bg-accents-1 text-black text-xs font-bold uppercase tracking-widest rounded-full border border-accents-2 mb-2 inline-block">
                            Current Challenge
                        </span>
                        <h3 className="text-xl font-bold text-black mt-1">{currentQuestion.question}</h3>
                    </div>
                    <button
                        onClick={nextQuestion}
                        className="p-2 hover:bg-accents-1 rounded-full transition-colors text-accents-4 hover:text-black"
                        title="Switch Question"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>

                {!evaluation ? (
                    <div className="space-y-4">
                        <textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Type your response here... (or imagine you are speaking it)"
                            className="w-full h-40 bg-white border border-accents-2 rounded-xl p-4 text-black placeholder:text-accents-3 focus:outline-none focus:ring-2 focus:ring-black transition-all resize-none"
                        />
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-accents-4 flex items-center gap-2 font-medium">
                                <Clock size={14} /> Min. 20 words recommended for AI analysis
                            </span>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting || !inputText.trim()}
                                className="px-6 py-2 bg-black hover:bg-accents-8 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all flex items-center gap-2 shadow-sm"
                            >
                                {isSubmitting ? <RefreshCw className="animate-spin" size={18} /> : <Zap size={18} />}
                                Evaluate Response
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {Object.entries(evaluation.breakdown).map(([key, val]) => (
                                <div key={key} className="bg-accents-1 p-4 rounded-xl border border-accents-2 text-center">
                                    <div className="text-2xl font-black text-black mb-1">{val}%</div>
                                    <div className="text-xs text-accents-4 uppercase font-bold tracking-widest">{key}</div>
                                    <div className="mt-2 h-1 bg-accents-2 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-black rounded-full transition-all duration-1000"
                                            style={{ width: `${val}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-accents-1 border border-accents-2 rounded-xl p-6">
                            <h4 className="text-black font-bold flex items-center gap-2 mb-3">
                                <Star size={18} /> AI Feedback
                            </h4>
                            <p className="text-accents-6 text-sm leading-relaxed">{evaluation.feedback}</p>
                        </div>

                        <div className="space-y-3">
                            <h4 className="text-accents-4 text-xs uppercase tracking-widest font-bold">Key Suggestions</h4>
                            {evaluation.suggestions.map((s, i) => (
                                <div key={i} className="flex items-start gap-3 text-accents-6 text-sm font-medium">
                                    <div className="mt-1 p-0.5 bg-black text-white rounded-full">
                                        <CheckCircle2 size={12} />
                                    </div>
                                    {s}
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={nextQuestion}
                            className="w-full py-3 border border-accents-2 hover:bg-accents-1 hover:border-black text-black rounded-xl transition-all flex items-center justify-center gap-2 font-bold"
                        >
                            Try Another Question <ArrowRight size={18} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    const renderPractice = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-bottom-4 duration-500">
            {[
                { title: "Self-Introduction", icon: <UserIcon size={20} />, tasks: ["Record a 60-second intro", "Highlight 3 key strengths", "Connect past to future goals"] },
                { title: "HR Interview", icon: <MessageSquare size={20} />, tasks: ["'Why should we hire you?'", "Describe a conflict resolution", "Where do you see yourself in 5 years?"] },
                { title: "Group Discussion", icon: <UsersIcon size={20} />, tasks: ["AI in Education: Pros & Cons", "Remote vs Office: Future of Work", "Ethical limits of Data Mining"] },
                { title: "Situational", icon: <Zap size={20} />, tasks: ["Handling tight deadlines", "Explain technical concept to client", "Responding to critical feedback"] }
            ].map((cat, idx) => (
                <div key={idx} className="bg-white border border-accents-2 p-5 rounded-2xl hover:border-black hover:shadow-sm transition-all group">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-accents-1 text-black rounded-lg group-hover:bg-black group-hover:text-white transition-colors">
                            {cat.icon}
                        </div>
                        <h4 className="text-black font-bold">{cat.title}</h4>
                    </div>
                    <div className="space-y-3">
                        {cat.tasks.map((task, i) => (
                            <div key={i} className="flex items-center justify-between text-sm text-accents-4 group-hover:text-black transition-colors font-medium">
                                <span className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-accents-3 rounded-full group-hover:bg-black transition-colors" /> {task}
                                </span>
                                <button className="text-transparent group-hover:text-black transition-all text-xs font-bold uppercase tracking-wider">Practice</button>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );

    const renderResources = () => (
        <div className="space-y-4 animate-in slide-in-from-right-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-accents-2 p-5 rounded-xl hover:border-black transition-colors">
                    <h4 className="text-black font-bold mb-3 flex items-center gap-2">
                        <FileText size={18} /> Professional Vocabulary
                    </h4>
                    <ul className="space-y-2 text-sm text-accents-5 font-medium">
                        <li className="flex gap-2 text-black"><strong className="text-accents-5">Synergize:</strong> Work together efficiently.</li>
                        <li className="flex gap-2 text-black"><strong className="text-accents-5">Spearhead:</strong> Lead a project or initiative.</li>
                        <li className="flex gap-2 text-black"><strong className="text-accents-5">Scalable:</strong> Able to handle increasing work.</li>
                    </ul>
                </div>
                <div className="bg-white border border-accents-2 p-5 rounded-xl hover:border-black transition-colors">
                    <h4 className="text-black font-bold mb-3 flex items-center gap-2">
                        <MessageSquare size={18} /> Email Etiquette
                    </h4>
                    <div className="space-y-2">
                        <p className="text-xs text-black font-medium bg-accents-1 border border-accents-2 p-3 rounded-lg italic">"I look forward to our meeting."</p>
                        <p className="text-xs text-black font-medium bg-accents-1 border border-accents-2 p-3 rounded-lg italic">"Please find the attached report for your review."</p>
                    </div>
                </div>
            </div>
            <div className="bg-black border border-black p-6 rounded-2xl flex items-center gap-4 text-white">
                <div className="p-3 bg-accents-8 text-white rounded-full">
                    <BookOpen size={24} />
                </div>
                <div>
                    <h4 className="text-white font-bold">Mastering the STAR Method</h4>
                    <p className="text-sm text-accents-3 font-medium mt-1">Learn how to answer behavioral questions using Situation, Task, Action, and Result.</p>
                </div>
                <button className="ml-auto p-2 bg-white text-black hover:bg-accents-2 rounded-lg transition-colors"><ArrowRight size={20} /></button>
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Header Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white border border-accents-2 p-6 rounded-2xl hover:border-black transition-colors">
                    <div className="flex items-center gap-2 text-black mb-2">
                        <BarChart2 size={16} />
                        <span className="text-xs font-bold uppercase tracking-widest text-accents-4">Comm Score</span>
                    </div>
                    <div className="text-3xl font-black text-black">{stats.score}%</div>
                    <div className="text-xs font-medium text-accents-4 mt-2">Based on {stats.sessions} sessions</div>
                </div>
                <div className="bg-white border border-accents-2 p-6 rounded-2xl hover:border-black transition-colors">
                    <div className="flex items-center gap-2 text-black mb-2">
                        <Zap size={16} />
                        <span className="text-xs font-bold uppercase tracking-widest text-accents-4">Speaking Streak</span>
                    </div>
                    <div className="text-3xl font-black text-black">{stats.streak} Days</div>
                    <div className="text-xs font-bold text-black mt-2">Keep it up!</div>
                </div>
                <div className="bg-white border border-accents-2 p-6 rounded-2xl hover:border-black transition-colors">
                    <div className="flex items-center gap-2 text-black mb-2">
                        <Star size={16} />
                        <span className="text-xs font-bold uppercase tracking-widest text-accents-4">Expertise Layer</span>
                    </div>
                    <div className="text-3xl font-black text-black">{stats.level}</div>
                    <div className="text-xs font-medium text-accents-4 mt-2">Global percentile: Top 15%</div>
                </div>
                <div className="bg-white border border-accents-2 p-6 rounded-2xl hover:border-black transition-colors">
                    <div className="flex items-center gap-2 text-black mb-2">
                        <Clock size={16} />
                        <span className="text-xs font-bold uppercase tracking-widest text-accents-4">Total Sessions</span>
                    </div>
                    <div className="text-3xl font-black text-black">{stats.sessions}</div>
                    <div className="text-xs font-medium text-accents-4 mt-2">Lifetime milestone</div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col md:flex-row gap-8">
                {/* Navigation Sidebar */}
                <div className="w-full md:w-64 space-y-2 flex-shrink-0">
                    {[
                        { id: 'assessment', label: 'Assessment', icon: <Mic size={18} /> },
                        { id: 'practice', label: 'Roadmap', icon: <Zap size={18} /> },
                        { id: 'resources', label: 'Resources', icon: <BookOpen size={18} /> }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-bold ${activeTab === tab.id
                                ? 'bg-black text-white shadow-md'
                                : 'text-accents-4 hover:bg-accents-1 hover:text-black'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}

                    <div className="mt-8 p-5 bg-accents-1 border border-accents-2 rounded-2xl">
                        <div className="flex items-center gap-2 text-black mb-2">
                            <AlertCircle size={16} />
                            <span className="text-xs font-bold uppercase tracking-widest">Pro Tip</span>
                        </div>
                        <p className="text-xs font-medium text-accents-5 leading-relaxed">
                            Recording your answers and listening back helps you catch filler words like "um" and "like".
                        </p>
                    </div>
                </div>

                {/* Tab Content */}
                <div className="flex-1 min-w-0">
                    {activeTab === 'assessment' && renderAssessment()}
                    {activeTab === 'practice' && renderPractice()}
                    {activeTab === 'resources' && renderResources()}
                </div>
            </div>
        </div>
    );
};

export default CommunicationSection;
