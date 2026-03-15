import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

// ─── Static roadmap content per domain ──────────────────────────────────────
const ROADMAPS = {
    "Software Development": {
        emoji: "💻",
        days: [
            {
                day: 1, topic: "Arrays & Strings",
                coding: ["Two Sum (Easy)", "Longest Substring Without Repeating Characters (Medium)"],
                reading: { label: "Array Data Structure - GeeksForGeeks", url: "https://www.geeksforgeeks.org/array-data-structure/" },
                project: "Build a command-line word frequency counter in your chosen language",
            },
            {
                day: 2, topic: "Linked Lists",
                coding: ["Reverse Linked List (Easy)", "Merge Two Sorted Lists (Easy)"],
                reading: { label: "Linked Lists - CS50", url: "https://cs50.harvard.edu/x/2024/notes/5/" },
                project: "Implement a basic browser history using a doubly linked list",
            },
            {
                day: 3, topic: "Stacks & Queues",
                coding: ["Valid Parentheses (Easy)", "Min Stack (Medium)"],
                reading: { label: "Stacks and Queues - Khan Academy", url: "https://www.khanacademy.org/computing/computer-science/algorithms" },
                project: "Build a task scheduler using a queue data structure",
            },
            {
                day: 4, topic: "Trees & Graphs",
                coding: ["Binary Tree Inorder Traversal (Easy)", "Number of Islands (Medium)"],
                reading: { label: "Graph Theory Intro - Programiz", url: "https://www.programiz.com/dsa/graph" },
                project: "Create a simple family tree visualization in the terminal",
            },
            {
                day: 5, topic: "System Design Basics",
                coding: ["Design HashMap (Medium)", "LRU Cache (Medium)"],
                reading: { label: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
                project: "Design a URL shortener on paper: define the API, DB schema, and flows",
            },
        ]
    },
    "Data Science": {
        emoji: "📊",
        days: [
            {
                day: 1, topic: "Python for Data Analysis",
                coding: ["Numpy Array Operations (Practice)", "Pandas DataFrame Manipulation (Practice)"],
                reading: { label: "10 Minutes to Pandas", url: "https://pandas.pydata.org/docs/user_guide/10min.html" },
                project: "Load a CSV dataset, clean null values, and print descriptive statistics",
            },
            {
                day: 2, topic: "Data Visualization",
                coding: ["Matplotlib Basic Plot (Practice)", "Seaborn Heatmap (Practice)"],
                reading: { label: "Matplotlib Official Tutorial", url: "https://matplotlib.org/stable/tutorials/index.html" },
                project: "Plot a correlation heatmap of Iris dataset using Seaborn",
            },
            {
                day: 3, topic: "Statistics for ML",
                coding: ["Mean, Median, Mode Calculator", "Standard Deviation from scratch"],
                reading: { label: "Statistics for Data Science - Towards Data Science", url: "https://towardsdatascience.com/statistics-for-data-science-part-1-descriptive-statistics-47af2d8f84df" },
                project: "Analyze a retail sales dataset: find top products and seasonal trends",
            },
            {
                day: 4, topic: "ML Fundamentals",
                coding: ["Implement Linear Regression (NumPy)", "Confusion Matrix from Scratch"],
                reading: { label: "Scikit-learn Quickstart", url: "https://scikit-learn.org/stable/getting_started.html" },
                project: "Train and evaluate a simple classification model on the Titanic dataset",
            },
            {
                day: 5, topic: "Feature Engineering",
                coding: ["One-Hot Encoding Practice", "StandardScaler Implementation"],
                reading: { label: "Feature Engineering for ML - O'Reilly", url: "https://www.oreilly.com/library/view/feature-engineering-for/9781491953235/" },
                project: "Engineer 3 new features from the Boston Housing dataset and compare model accuracy",
            },
        ]
    },
    "Machine Learning": {
        emoji: "🤖",
        days: [
            {
                day: 1, topic: "Supervised Learning",
                coding: ["Implement KNN Classifier", "Decision Tree Split Logic"],
                reading: { label: "A Tour of ML Algorithms - Machine Learning Mastery", url: "https://machinelearningmastery.com/a-tour-of-machine-learning-algorithms/" },
                project: "Train a Random Forest model to predict student pass/fail",
            },
            {
                day: 2, topic: "Gradient Descent",
                coding: ["Vectorized Gradient Descent", "Cost Function Plotting"],
                reading: { label: "Gradient Descent - Andrew Ng Notes", url: "https://www.coursera.org/learn/machine-learning" },
                project: "Implement batch gradient descent for linear regression from scratch",
            },
            {
                day: 3, topic: "Neural Networks",
                coding: ["Forward Pass Implementation", "Backpropagation Logic"],
                reading: { label: "Neural Networks and Deep Learning - 3Blue1Brown", url: "https://www.3blue1brown.com/topics/neural-networks" },
                project: "Build a 2-layer MLP for XOR classification using NumPy",
            },
            {
                day: 4, topic: "Model Evaluation",
                coding: ["Cross-Validation from Scratch", "ROC-AUC Curve"],
                reading: { label: "Model Evaluation - Scikit-learn docs", url: "https://scikit-learn.org/stable/modules/model_evaluation.html" },
                project: "Compare accuracy of 3 different classifiers on a real dataset",
            },
            {
                day: 5, topic: "NLP Basics",
                coding: ["TF-IDF Vectorizer", "Cosine Similarity"],
                reading: { label: "NLTK Book Chapter 1", url: "https://www.nltk.org/book/ch01.html" },
                project: "Build a basic text classifier for sentiment analysis",
            },
        ]
    },
    "Web Development": {
        emoji: "🌐",
        days: [
            {
                day: 1, topic: "HTML & CSS Fundamentals",
                coding: ["Responsive Card Layout", "CSS Grid / Flexbox"],
                reading: { label: "MDN HTML Basics", url: "https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics" },
                project: "Build a personal portfolio landing page with responsive design",
            },
            {
                day: 2, topic: "JavaScript Essentials",
                coding: ["Closure & Scope Quiz", "Array .map / .filter / .reduce"],
                reading: { label: "JavaScript.info - The Modern JavaScript Tutorial", url: "https://javascript.info/" },
                project: "Build a to-do list app with localStorage persistence",
            },
            {
                day: 3, topic: "React Basics",
                coding: ["useState / useEffect Practice", "Props Drilling Challenge"],
                reading: { label: "React Official Quickstart", url: "https://react.dev/learn" },
                project: "Build a weather widget that fetches from a public API",
            },
            {
                day: 4, topic: "REST APIs",
                coding: ["Build a CRUD Express API", "Axios Fetch Practice"],
                reading: { label: "RESTful API Design Guide", url: "https://restfulapi.net/" },
                project: "Create a full-stack contact form with Node.js + MongoDB storage",
            },
            {
                day: 5, topic: "Deployment",
                coding: ["Vite Production Build", "Docker Containerization"],
                reading: { label: "Vercel Deployment Guide", url: "https://vercel.com/docs" },
                project: "Deploy your portfolio to Vercel with a custom domain",
            },
        ]
    },
};

const LANGUAGES = ["Python", "Java", "C++", "JavaScript"];

// ─── Practice Tests per Domain ───────────────────────────────────────────────
const TESTS = {
    "Software Development": [
        { id: "t1", q: "Write a function that checks if a string is a palindrome.", hint: "Consider using two pointers." },
        { id: "t2", q: "Given an array, find all pairs that sum to a target value.", hint: "Use a HashSet for O(n) time." },
    ],
    "Data Science": [
        { id: "t1", q: "Explain the difference between L1 and L2 regularization and when to use each.", hint: "Think about sparse vs. dense weights." },
        { id: "t2", q: "How would you handle a dataset with 40% missing values?", hint: "Consider imputation strategies and domain knowledge." },
    ],
    "Machine Learning": [
        { id: "t1", q: "What is the bias-variance tradeoff? Give an example.", hint: "Think about underfitting vs. overfitting." },
        { id: "t2", q: "Explain how gradient boosting differs from bagging.", hint: "Sequential vs. parallel ensemble methods." },
    ],
    "Web Development": [
        { id: "t1", q: "Explain the difference between async/await and Promises in JavaScript.", hint: "Consider error handling and readability." },
        { id: "t2", q: "What happens when you type a URL in the browser and press Enter?", hint: "DNS, TCP, HTTP, rendering pipeline." },
    ],
};

// ─── Main Component ──────────────────────────────────────────────────────────
const PracticeSection = ({ user }) => {
    const [domain, setDomain] = useState("");
    const [language, setLanguage] = useState("Python");
    const [openDay, setOpenDay] = useState(null);
    const [completedTasks, setCompletedTasks] = useState(new Set());
    const [savingTask, setSavingTask] = useState(null);
    const [testAnswer, setTestAnswer] = useState({});
    const [testResult, setTestResult] = useState({});

    const roadmap = ROADMAPS[domain];
    const tests = TESTS[domain] || [];

    // Fetch saved progress when domain/language changes
    useEffect(() => {
        if (!user?.username || !domain) return;
        const load = async () => {
            try {
                const data = await api.getUserProgress(user.username);
                if (data.completed_tasks) {
                    setCompletedTasks(new Set(data.completed_tasks));
                }
            } catch (e) { /* ignore */ }
        };
        load();
    }, [user, domain]);

    const completeTask = async (taskId, taskType) => {
        if (!user?.username || completedTasks.has(taskId)) return;
        setSavingTask(taskId);
        try {
            await api.updateProfile(user.username, { task_id: taskId, task_type: taskType });
            setCompletedTasks((prev) => new Set([...prev, taskId]));
        } catch (e) { /* ignore */ } finally {
            setSavingTask(null);
        }
    };

    const totalTasks = roadmap ? roadmap.days.length * 4 : 0;
    const doneCount = completedTasks.size;
    const pct = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

    if (!domain) {
        return (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
                <header>
                    <h2 className="text-4xl font-black tracking-tighter">Practice & Roadmap</h2>
                    <p className="text-accents-5 mt-2">Select a domain to generate your AI structured learning plan.</p>
                </header>

                <div className="grid md:grid-cols-2 gap-6">
                    {Object.entries(ROADMAPS).map(([name, { emoji }]) => (
                        <button
                            key={name}
                            onClick={() => { setDomain(name); setCompletedTasks(new Set()); setOpenDay(null); }}
                            className="p-10 border border-accents-2 rounded-2xl text-left hover:border-black transition-all group bg-accents-1"
                        >
                            <span className="text-4xl mb-4 block">{emoji}</span>
                            <h3 className="text-xl font-bold mb-1">{name}</h3>
                            <p className="text-sm text-accents-4 group-hover:text-black transition-colors">
                                {ROADMAPS[name].days.length}-Day Structured Roadmap →
                            </p>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
            {/* Header */}
            <header className="flex justify-between items-start border-b border-accents-2 pb-8">
                <div>
                    <button onClick={() => setDomain("")} className="text-xs uppercase font-bold text-accents-4 hover:text-black mb-3 block">
                        ← All Domains
                    </button>
                    <h2 className="text-4xl font-black tracking-tighter">{roadmap.emoji} {domain}</h2>
                    <p className="text-accents-5 mt-1">{roadmap.days.length}-Day AI Placement Roadmap</p>
                </div>
                <div className="flex items-center gap-4">
                    <div>
                        <label className="block text-[10px] uppercase font-bold tracking-widest text-accents-4 mb-1">Language</label>
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="border border-accents-2 rounded-lg px-3 py-2 font-bold focus:border-black focus:outline-none bg-white text-sm"
                        >
                            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                        </select>
                    </div>
                </div>
            </header>

            {/* Progress Bar */}
            <div className="p-8 border border-accents-2 rounded-2xl bg-white">
                <div className="flex justify-between text-sm font-bold mb-3">
                    <span>Overall Progress</span>
                    <span>{doneCount} / {totalTasks} tasks · {pct}%</span>
                </div>
                <div className="w-full bg-accents-2 h-3 rounded-full overflow-hidden">
                    <div className="bg-black h-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-6 text-center">
                    <div className="p-4 bg-accents-1 rounded-xl">
                        <p className="text-2xl font-black">{doneCount}</p>
                        <p className="text-xs font-bold text-accents-4 uppercase tracking-widest mt-1">Completed</p>
                    </div>
                    <div className="p-4 bg-accents-1 rounded-xl">
                        <p className="text-2xl font-black">{roadmap.days.length}</p>
                        <p className="text-xs font-bold text-accents-4 uppercase tracking-widest mt-1">Days</p>
                    </div>
                    <div className="p-4 bg-accents-1 rounded-xl">
                        <p className="text-2xl font-black">{language}</p>
                        <p className="text-xs font-bold text-accents-4 uppercase tracking-widest mt-1">Language</p>
                    </div>
                </div>
            </div>

            {/* Daily Roadmap Accordion */}
            <section>
                <h3 className="text-lg font-bold mb-4">📅 Daily Learning Plan</h3>
                <div className="space-y-4">
                    {roadmap.days.map((d) => {
                        const dayTasks = [
                            { id: `d${d.day}-c1`, type: "coding", label: d.coding[0] },
                            { id: `d${d.day}-c2`, type: "coding", label: d.coding[1] },
                            { id: `d${d.day}-r`, type: "reading", label: d.reading.label },
                            { id: `d${d.day}-p`, type: "project", label: d.project },
                        ];
                        const dayDone = dayTasks.filter((t) => completedTasks.has(t.id)).length;
                        const isOpen = openDay === d.day;

                        return (
                            <div key={d.day} className="border border-accents-2 rounded-2xl overflow-hidden">
                                <button
                                    onClick={() => setOpenDay(isOpen ? null : d.day)}
                                    className="w-full flex justify-between items-center p-6 hover:bg-accents-1 transition-colors text-left"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-black border-2 ${dayDone === 4 ? "bg-black text-white border-black" : "border-accents-3"}`}>
                                            {dayDone === 4 ? "✓" : `D${d.day}`}
                                        </span>
                                        <div>
                                            <p className="font-bold text-lg">{d.topic}</p>
                                            <p className="text-xs text-accents-4">{dayDone}/4 tasks done</p>
                                        </div>
                                    </div>
                                    <span className="text-accents-4 font-bold">{isOpen ? "▲" : "▼"}</span>
                                </button>

                                {isOpen && (
                                    <div className="p-6 pt-0 space-y-6 border-t border-accents-2 bg-accents-1">
                                        {/* Coding Problems */}
                                        <div>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-accents-4 mb-3">💡 Coding Problems ({language})</p>
                                            <div className="space-y-3">
                                                {[d.coding[0], d.coding[1]].map((prob, i) => {
                                                    const tid = `d${d.day}-c${i + 1}`;
                                                    const done = completedTasks.has(tid);
                                                    return (
                                                        <div key={tid} className="flex items-center justify-between p-4 bg-white rounded-xl border border-accents-2">
                                                            <span className={`font-medium text-sm ${done ? "line-through text-accents-4" : ""}`}>{prob}</span>
                                                            <button
                                                                onClick={() => completeTask(tid, "coding")}
                                                                disabled={done || savingTask === tid}
                                                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${done ? "bg-accents-2 text-accents-4" : "bg-black text-white hover:bg-accents-6"}`}
                                                            >
                                                                {savingTask === tid ? "Saving…" : done ? "Done ✓" : "Mark Done"}
                                                            </button>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Reading */}
                                        <div>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-accents-4 mb-3">📚 Reading Resource</p>
                                            <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-accents-2">
                                                <a href={d.reading.url} target="_blank" rel="noreferrer" className="text-sm font-medium underline hover:text-black">
                                                    {d.reading.label}
                                                </a>
                                                <button
                                                    onClick={() => completeTask(`d${d.day}-r`, "reading")}
                                                    disabled={completedTasks.has(`d${d.day}-r`) || savingTask === `d${d.day}-r`}
                                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ml-4 shrink-0 ${completedTasks.has(`d${d.day}-r`) ? "bg-accents-2 text-accents-4" : "bg-black text-white hover:bg-accents-6"}`}
                                                >
                                                    {completedTasks.has(`d${d.day}-r`) ? "Done ✓" : "Mark Read"}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Mini Project */}
                                        <div>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-accents-4 mb-3">🛠️ Mini Project</p>
                                            <div className="flex items-start justify-between p-4 bg-white rounded-xl border border-accents-2 gap-4">
                                                <p className={`text-sm font-medium ${completedTasks.has(`d${d.day}-p`) ? "line-through text-accents-4" : ""}`}>{d.project}</p>
                                                <button
                                                    onClick={() => completeTask(`d${d.day}-p`, "project")}
                                                    disabled={completedTasks.has(`d${d.day}-p`) || savingTask === `d${d.day}-p`}
                                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${completedTasks.has(`d${d.day}-p`) ? "bg-accents-2 text-accents-4" : "bg-black text-white hover:bg-accents-6"}`}
                                                >
                                                    {completedTasks.has(`d${d.day}-p`) ? "Done ✓" : "Mark Done"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Practice Tests */}
            {tests.length > 0 && (
                <section>
                    <h3 className="text-lg font-bold mb-4">📝 Practice Assessment</h3>
                    <div className="space-y-6">
                        {tests.map((test) => (
                            <div key={test.id} className="p-8 border border-black rounded-2xl space-y-4">
                                <p className="font-bold text-lg">{test.q}</p>
                                <p className="text-xs text-accents-4 italic">💡 Hint: {test.hint}</p>
                                {!testResult[test.id] ? (
                                    <>
                                        <textarea
                                            placeholder="Write your answer here..."
                                            value={testAnswer[test.id] || ""}
                                            onChange={(e) => setTestAnswer((prev) => ({ ...prev, [test.id]: e.target.value }))}
                                            className="w-full h-32 p-4 border border-accents-2 rounded-xl focus:border-black focus:outline-none resize-none bg-white text-sm"
                                        />
                                        <button
                                            onClick={() => {
                                                if ((testAnswer[test.id] || "").trim().length > 10) {
                                                    setTestResult((prev) => ({ ...prev, [test.id]: true }));
                                                    completeTask(`test-${test.id}`, "test");
                                                }
                                            }}
                                            className="btn-primary px-6 py-3 text-sm"
                                        >
                                            Submit Answer
                                        </button>
                                    </>
                                ) : (
                                    <div className="p-4 bg-accents-1 rounded-xl flex items-center gap-3">
                                        <span className="text-2xl">✅</span>
                                        <div>
                                            <p className="font-bold text-sm">Submitted! Great job.</p>
                                            <p className="text-xs text-accents-4">Your answer has been recorded. Review it against reference solutions to improve.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default PracticeSection;
