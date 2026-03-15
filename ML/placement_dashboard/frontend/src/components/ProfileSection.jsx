import React, { useState } from 'react';

const ProfileSection = ({ user, onUpdateSuccess }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    if (!user) {
        return <div className="p-20 text-center text-accents-5">Please sign in to view your profile.</div>;
    }

    const basic_profile = user.basic_profile || {};
    const professional_experience = user.professional_experience || {};
    const technical_skills = user.technical_skills || {};

    const handleEditClick = () => {
        setEditData({
            full_name: basic_profile.full_name || '',
            email: basic_profile.email || '',
            department: basic_profile.department || '',
            student_id: basic_profile.student_id || '',
            year_of_study: basic_profile.year_of_study || '',
            cgpa: basic_profile.cgpa || '',
            marks_10th: basic_profile.marks_10th || '',
            marks_12th: basic_profile.marks_12th || '',
            projects_completed: professional_experience.projects_completed || 0,
            internships: professional_experience.internship_count || 0,
            programming_languages: technical_skills.programming_languages?.join(', ') || ''
        });
        setIsEditing(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch('http://127.0.0.1:5000/api/user/update-profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: user.username,
                    ...editData,
                    programming_languages: editData.programming_languages
                        ? editData.programming_languages.split(',').map(l => l.trim()).filter(Boolean)
                        : []
                })
            });
            const data = await res.json();
            if (data.success) {
                // If App.jsx passes onUpdateSuccess, we can trigger a refetch of user data
                if (onUpdateSuccess) onUpdateSuccess(data.user);
                setIsEditing(false);
            }
        } catch (err) {
            console.error('Update failed', err);
        } finally {
            setIsSaving(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Just now';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (isEditing) {
        return (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <header className="flex justify-between items-center border-b border-accents-2 pb-8">
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter">Edit Profile</h1>
                        <p className="text-accents-5 mt-2">Update your information for better AI recommendations.</p>
                    </div>
                </header>

                <form onSubmit={handleSave} className="grid lg:grid-cols-2 gap-10">
                    <div className="space-y-6">
                        <h3 className="text-lg font-bold">Academic & Basic Info</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">Full Name</label>
                                <input
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.full_name}
                                    onChange={e => setEditData({ ...editData, full_name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">Email</label>
                                <input
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.email}
                                    onChange={e => setEditData({ ...editData, email: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">Student ID</label>
                                <input
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.student_id}
                                    onChange={e => setEditData({ ...editData, student_id: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">Department</label>
                                <input
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.department}
                                    onChange={e => setEditData({ ...editData, department: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">10th %</label>
                                <input
                                    type="number" step="0.1"
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.marks_10th}
                                    onChange={e => setEditData({ ...editData, marks_10th: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">12th %</label>
                                <input
                                    type="number" step="0.1"
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.marks_12th}
                                    onChange={e => setEditData({ ...editData, marks_12th: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">CGPA</label>
                                <input
                                    type="number" step="0.1"
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.cgpa}
                                    onChange={e => setEditData({ ...editData, cgpa: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h3 className="text-lg font-bold">Experience & Skills</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">Projects</label>
                                <input
                                    type="number"
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.projects_completed}
                                    onChange={e => setEditData({ ...editData, projects_completed: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">Internships</label>
                                <input
                                    type="number"
                                    className="w-full p-3 border border-accents-2 rounded-lg"
                                    value={editData.internships}
                                    onChange={e => setEditData({ ...editData, internships: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-accents-4 mb-2">Languages (comma-separated)</label>
                            <input
                                className="w-full p-3 border border-accents-2 rounded-lg"
                                placeholder="e.g. Python, Java"
                                value={editData.programming_languages}
                                onChange={e => setEditData({ ...editData, programming_languages: e.target.value })}
                            />
                        </div>
                        <div className="flex gap-4 pt-6">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex-1 bg-black text-white p-4 rounded-xl font-bold hover:bg-accents-8 transition-colors disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save Profile'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="px-8 border border-accents-2 rounded-xl font-bold hover:bg-accents-1 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4">
            <header className="flex justify-between items-center border-b border-accents-2 pb-8">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter">My Profile</h1>
                    <p className="text-accents-5 mt-2">Manage your academic and technical information.</p>
                </div>
                <div className="flex items-center gap-8">
                    <button
                        onClick={handleEditClick}
                        className="px-6 py-2 bg-black text-white rounded-full text-sm font-bold hover:bg-accents-8 transition-colors"
                    >
                        Edit Profile
                    </button>
                    <div className="text-right flex gap-8">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-accents-4">Member Since</p>
                            <p className="text-xl font-bold text-nowrap">{formatDate(user.created_at)}</p>
                        </div>
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-accents-4 text-nowrap">Student ID</p>
                            <p className="text-xl font-black">{basic_profile.student_id || 'N/A'}</p>
                        </div>
                    </div>
                </div>
            </header>

            <section className="grid lg:grid-cols-2 gap-8">
                {/* Basic Profile Card */}
                <div className="p-10 border border-accents-2 rounded-2xl bg-white">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-black"></span>
                        Academic Details
                    </h3>
                    <ul className="space-y-4">
                        <li className="flex justify-between items-center border-b border-accents-1 pb-3">
                            <span className="text-accents-5 font-medium">Full Name</span>
                            <span className="font-bold">{basic_profile.full_name || user.username}</span>
                        </li>
                        <li className="flex justify-between items-center border-b border-accents-1 pb-3">
                            <span className="text-accents-5 font-medium">Email</span>
                            <span className="font-bold">{basic_profile.email || 'Not provided'}</span>
                        </li>
                        <li className="flex justify-between items-center border-b border-accents-1 pb-3">
                            <span className="text-accents-5 font-medium">Department</span>
                            <span className="font-bold">{basic_profile.department || 'Not specified'}</span>
                        </li>
                        <li className="flex justify-between items-center border-b border-accents-1 pb-3">
                            <span className="text-accents-5 font-medium text-nowrap">Year of Study</span>
                            <span className="font-bold">{basic_profile.year_of_study || '-'}</span>
                        </li>
                        <li className="flex justify-between items-center">
                            <span className="text-accents-5 font-medium">Current CGPA</span>
                            <span className="font-black text-lg">{basic_profile.cgpa || '0.0'}</span>
                        </li>
                    </ul>
                </div>

                {/* Technical Profile Card */}
                <div className="p-10 border border-black rounded-2xl bg-black text-white">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                        Technical Baseline
                    </h3>
                    <ul className="space-y-5">
                        <li>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-accents-4">Data Structures & Algorithms</span>
                                <span className="font-bold">{technical_skills.dsa_proficiency || 5}/10</span>
                            </div>
                            <div className="w-full bg-accents-8 h-2 rounded-full overflow-hidden">
                                <div className="bg-white h-full" style={{ width: `${((technical_skills.dsa_proficiency || 5) / 10) * 100}%` }}></div>
                            </div>
                        </li>
                        <li>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-accents-4">System Design</span>
                                <span className="font-bold">{technical_skills.system_design_knowledge || 5}/10</span>
                            </div>
                            <div className="w-full bg-accents-8 h-2 rounded-full overflow-hidden">
                                <div className="bg-white h-full" style={{ width: `${((technical_skills.system_design_knowledge || 5) / 10) * 100}%` }}></div>
                            </div>
                        </li>
                        <li>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-accents-4 text-nowrap">Programming Languages</span>
                                <span className="font-bold break-all ml-4 text-right">
                                    {technical_skills.programming_languages?.length > 0
                                        ? technical_skills.programming_languages.join(', ')
                                        : 'Not specified'}
                                </span>
                            </div>
                        </li>
                    </ul>
                </div>
            </section>

            <section className="p-10 border border-accents-2 rounded-2xl bg-accents-1">
                <h3 className="text-lg font-bold mb-6">Professional Experience Summary</h3>
                <div className="grid grid-cols-3 gap-6 text-center">
                    <div className="p-6 bg-white rounded-xl border border-accents-2">
                        <p className="text-3xl font-black">{professional_experience.projects_completed || 0}</p>
                        <p className="text-xs font-bold tracking-widest text-accents-5 uppercase mt-2">Projects</p>
                    </div>
                    <div className="p-6 bg-white rounded-xl border border-accents-2">
                        <p className="text-3xl font-black">{professional_experience.hackathon_participation || 0}</p>
                        <p className="text-xs font-bold tracking-widest text-accents-5 uppercase mt-2 text-nowrap">Hackathons</p>
                    </div>
                    <div className="p-6 bg-white rounded-xl border border-accents-2">
                        <p className="text-3xl font-black">{professional_experience.internship_count || 0}</p>
                        <p className="text-xs font-bold tracking-widest text-accents-5 uppercase mt-2">Internships</p>
                    </div>
                </div>
            </section>
        </div>);
};

export default ProfileSection;
