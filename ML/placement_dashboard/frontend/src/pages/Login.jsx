import React, { useState } from 'react';
import { api } from '../services/api';

const Login = ({ onLoginSuccess }) => {
    const [isSignup, setIsSignup] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: '',
        email: '',
        studentId: '',
        department: '',
        yearOfStudy: '',
        cgpa: '',
        marks10th: '',
        marks12th: '',
        numProjects: '',
        internships: '',
        languages: ''
    });

    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isSignup) {
                const data = await api.signup(formData);
                if (data.success) {
                    setIsSignup(false);
                    setError('Account created. Please sign in.');
                } else {
                    setError(data.message || 'Registration failed');
                }
            } else {
                const data = await api.login(formData.username, formData.password);
                if (data.success) {
                    onLoginSuccess(data.user);
                } else {
                    setError(data.message || 'Login failed');
                }
            }
        } catch (err) {
            setError('Connection error');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-accents-1 px-4">
            <div className="auth-card max-w-md w-full bg-white p-10 space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold tracking-tight">
                        {isSignup ? 'Create Account' : 'Welcome back'}
                    </h2>
                    <p className="text-accents-5 mt-2">
                        {isSignup ? 'Complete your profile to begin.' : 'Sign in to access your dashboard.'}
                    </p>
                    {error && <p className="mt-4 text-sm font-bold text-red-600">{error}</p>}
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                    {isSignup && (
                        <div>
                            <label className="block text-sm font-medium text-accents-6 mb-1">Email</label>
                            <input
                                type="email"
                                required
                                className="w-full px-4 py-3 rounded-md border border-accents-2 focus:border-black focus:outline-none transition-colors"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-accents-6 mb-1">Username</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-3 rounded-md border border-accents-2 focus:border-black focus:outline-none transition-colors"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-accents-6 mb-1">Password</label>
                        <input
                            type="password"
                            required
                            className="w-full px-4 py-3 rounded-md border border-accents-2 focus:border-black focus:outline-none transition-colors"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>

                    <button type="submit" className="btn-primary w-full py-4 text-base">
                        {isSignup ? 'Register' : 'Sign In'}
                    </button>
                </form>

                <div className="text-center text-sm">
                    <button
                        onClick={() => setIsSignup(!isSignup)}
                        className="text-accents-5 hover:text-black transition-colors"
                    >
                        {isSignup ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
