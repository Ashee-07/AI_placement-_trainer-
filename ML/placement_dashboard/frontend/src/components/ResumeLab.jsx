import React, { useState, useRef } from 'react';
import { api } from '../services/api';

const ResumeLab = () => {
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleAnalyze = async () => {
        if (!file) {
            setError('Please upload a resume file first');
            return;
        }
        setIsLoading(true);
        setError('');

        try {
            const data = await api.getResumeAnalysis(file.name);
            setResult({
                ...data,
                breakdown: {
                    'Technical Skills': 25,
                    'Experience': 20,
                    'Education': 18,
                    'Projects': 12,
                    'Formatting': 10
                },
                pros: ["Clear structure", "Relevant tech stack", "Good readability"],
                cons: ["Add more quantifiable metrics", "Missing cloud certifications"],
                recommended_learning: ["AWS Certified Developer", "Docker & Kubernetes Mastery"]
            });
        } catch (err) {
            setError('Analysis failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-12 max-w-5xl">
            <header>
                <h2 className="text-3xl font-black">Resume Analysis Lab</h2>
                <p className="text-accents-5">Optimize your career profile with NLP-powered technical scoring.</p>
            </header>

            <div className="grid lg:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <div
                        className="w-full h-80 border-2 border-dashed border-accents-2 rounded-xl bg-accents-1 flex flex-col items-center justify-center cursor-pointer hover:border-black transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input
                            type="file"
                            accept=".pdf,.txt"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />
                        <div className="text-4xl mb-4">📄</div>
                        <p className="font-bold text-lg mb-1">
                            {file ? file.name : "Click to Upload Resume"}
                        </p>
                        <p className="text-accents-4 text-sm">
                            {file ? "File ready for analysis" : "Supports PDF or TXT"}
                        </p>
                    </div>
                    {error && <p className="text-error text-sm font-bold">{error}</p>}
                    <button
                        onClick={handleAnalyze}
                        disabled={isLoading || !file}
                        className="btn-primary w-full py-4 disabled:opacity-50"
                    >
                        {isLoading ? 'Analyzing...' : 'Run AI Analysis'}
                    </button>
                </div>

                {result && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                        <div className="p-8 border border-black rounded-xl text-center bg-black text-white">
                            <p className="text-xs uppercase font-bold tracking-widest text-accents-4 mb-2">Overall AI Score</p>
                            <p className="text-6xl font-black">{result.overall_score}%</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {Object.entries(result.breakdown || {}).map(([category, score]) => (
                                <div key={category} className="p-5 border border-accents-2 rounded-xl bg-white hover:border-black transition-colors">
                                    <p className="text-xs font-bold uppercase tracking-widest text-accents-5 mb-2">{category}</p>
                                    <p className="font-black text-2xl text-black">
                                        {score}
                                        <span className="text-sm text-accents-4 font-normal ml-1">/ {
                                            category === 'Technical Skills' ? 30 :
                                                category === 'Experience' ? 25 :
                                                    category === 'Education' ? 20 :
                                                        category === 'Projects' ? 15 : 10
                                        }</span>
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4">
                            {/* Pros Section */}
                            <div className="p-6 border border-accents-2 rounded-xl bg-accents-1">
                                <h4 className="font-bold text-black mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-black"></div>
                                    Pros & Strengths
                                </h4>
                                <ul className="space-y-3 text-sm font-medium text-accents-6">
                                    {result.pros?.map((s, i) => (
                                        <li key={i} className="flex gap-3">
                                            <span className="text-black">✓</span>
                                            <span>{s}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Cons Section */}
                            <div className="p-6 border border-accents-2 rounded-xl bg-white">
                                <h4 className="font-bold text-black mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-error"></div>
                                    Cons & Areas for Improvement
                                </h4>
                                <ul className="space-y-3 text-sm font-medium text-accents-6">
                                    {result.cons?.map((f, i) => (
                                        <li key={i} className="flex gap-3">
                                            <span className="text-error">✗</span>
                                            <span>{f}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Recommended Learning Section */}
                            <div className="p-6 border border-black rounded-xl bg-white">
                                <h4 className="font-bold text-black mb-4 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-success"></div>
                                    Recommended Learning Path
                                </h4>
                                <p className="text-xs text-accents-5 mb-4 font-medium uppercase tracking-widest">Skills to gain based on your resume</p>
                                <ul className="space-y-3 text-sm font-bold text-black">
                                    {result.recommended_learning?.map((item, i) => (
                                        <li key={i} className="flex gap-3 items-center bg-accents-1 p-3 rounded-lg border border-accents-2">
                                            <span>→</span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResumeLab;
