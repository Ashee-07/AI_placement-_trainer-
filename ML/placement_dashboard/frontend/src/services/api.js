/**
 * Mock API Service
 * Replaces all backend calls with client-side logic.
 */

const getMockUser = (username) => ({
    username: username || 'student',
    basic_profile: {
        full_name: (username || 'student').charAt(0).toUpperCase() + (username || 'student').slice(1),
        email: `${username || 'student'}@vignan.ac.in`,
        student_id: 'VGN' + Math.floor(1000 + Math.random() * 9000),
        department: 'Computer Science',
        year_of_study: 3,
        cgpa: 8.7,
        marks_10th: 92.5,
        marks_12th: 90.0,
    },
    technical_skills: {
        programming_languages: ['Python', 'JavaScript', 'Java'],
        dsa_proficiency: 8,
        system_design_knowledge: 7,
        database_knowledge: 8,
        web_development_skills: 9
    },
    practice_performance: {
        coding_practice_score: 85.0,
        mock_interview_score: 78.0,
        number_of_practice_sessions: 24,
        problem_solving_streak: 7
    },
    professional_experience: {
        internship_experience: ['Summer Intern at Tech Solutions'],
        internship_count: 1,
        projects_completed: 4,
        hackathon_participation: 3
    },
    ai_evaluation_attributes: {
        placement_readiness_score: 89.0,
        technical_skill_gap_count: 1,
        communication_skill_rating: 82.0,
        resume_score: 85.0
    }
});

export const api = {
    login: async (username, password) => {
        console.log('Mock Login:', username);
        return { success: true, user: getMockUser(username) };
    },

    signup: async (data) => {
        console.log('Mock Signup:', data);
        return { success: true, message: 'Account created successfully!' };
    },

    getProfile: async (username) => {
        return getMockUser(username);
    },

    updateProfile: async (username, data) => {
        console.log('Mock Update Profile:', username, data);
        return { success: true };
    },

    getUserProgress: async (username) => {
        return {
            streak: 7,
            timeline: [
                { date: '2024-03-10', avg_score: 75, attempts: 2, domain: 'Data Structures', practice_type: 'coding' },
                { date: '2024-03-12', avg_score: 85, attempts: 3, domain: 'Algorithms', practice_type: 'coding' },
                { date: '2024-03-15', avg_score: 90, attempts: 1, domain: 'System Design', practice_type: 'coding' },
            ],
            domain_progress: {
                'Data Structures': { avg_score: 82, is_weak: false },
                'Algorithms': { avg_score: 88, is_weak: false },
                'System Design': { avg_score: 65, is_weak: true },
                'Web Dev': { avg_score: 92, is_weak: false }
            },
            comm_stats: { score: 82, sessions: 15, streak: 3, level: 'Expert', history: [] }
        };
    },

    getPrediction: async (profile) => {
        return {
            placed: true,
            probability: 92.5,
            readiness_pct: 89,
            status: "Highly Ready",
            scores: {
                cgpa_norm: 87,
                tech_score: 85,
                coding_practice: 90,
                exp_norm: 80,
                comm_score: 82
            },
            gaps: ["Advanced System Design"],
            suggestions: ["Focus on large-scale distributed systems architecture."]
        };
    },

    getInterviewQuestions: async (domain) => {
        const questions = [
            { id: '1', question: 'How do you handle memory management in Python?', difficulty: 'Medium' },
            { id: '2', question: 'Explain the difference between optimistic and pessimistic locking.', difficulty: 'Hard' },
            { id: '3', question: 'What is the CAP theorem?', difficulty: 'Medium' }
        ];
        return questions[Math.floor(Math.random() * questions.length)];
    },

    evaluateInterview: async (answer) => {
        return {
            score: 85,
            feedback: "Strong technical understanding shown. Good articulation of core concepts.",
            strengths: ["Clarity", "Technical accuracy"],
            improvements: ["Provide more concrete examples"]
        };
    },

    getResumeAnalysis: async (text) => {
        return {
            overall_score: 85,
            parsed_skills: ["Python", "React", "SQL", "Cloud Computing"],
            missing_skills: ["Docker", "Kubernetes"],
            suggestions: ["Quantify your impact in project descriptions.", "Add a certifications section."],
            readability_score: 90
        };
    },

    getJobRecommendations: async (skills) => {
        return [
            { title: "Frontend Engineer", company: "Google", match: "95%", location: "Bangalore" },
            { title: "Full Stack Developer", company: "Microsoft", match: "88%", location: "Hyderabad" },
            { title: "Software Engineer", company: "Amazon", match: "82%", location: "Chennai" }
        ];
    }
};
