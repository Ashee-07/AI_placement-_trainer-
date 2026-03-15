# AI Placement Trainer 🚀

A comprehensive, pure-frontend AI-based placement preparation dashboard designed to help students track their readiness, bridge skill gaps, and excel in interviews.

## ✨ Core Features

### 1. 🤖 AI Placement Predictor
Analyzes your academic profile (CGPA, 10th/12th marks) and technical skills to calculate a holistic placement readiness score and predict the likelihood of placement based on historical trends.

### 2. 📝 Resume Analysis Lab
Upload your resume (PDF/TXT) for an instant AI-powered technical score. Identifies strengths, weaknesses, and suggests missing skills to make your profile stand out.

### 3. 🎙️ Mock Interview & Communication Trainer
Practice interview questions across various domains (HR, Technical, Situational). Get immediate AI feedback on your responses, including clarity, technical accuracy, and areas for improvement.

### 4. 📈 Dynamic Skill Roadmap
Get a structured, day-by-day learning plan tailored to your chosen domain (Software Development, Data Science, Web Dev, etc.). Track your progress through coding challenges and projects.

### 5. 💼 Job Eligibility Matcher
Browse opportunities and see an instant eligibility match based on your academic and technical profile.

---

## 🛠️ Technology Stack

- **Frontend**: React.js (Vite)
- **Styling**: Vanilla CSS (Modern, Responsive Design)
- **Icons**: Lucide-React
- **Charts**: Recharts
- **Backend**: *Stateless Client-side Mock API* (No server required! All logic runs in the browser.)

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your system.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Ashee-07/AI_placement_trainer.git
   ```
2. Navigate to the frontend directory:
   ```bash
   cd placement_dashboard/frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### Running Locally
You can start the project using the provided batch script or via npm:

**Option 1: Batch Script**
Run `run_frontend.bat` from the root directory.

**Option 2: NPM**
```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## 💡 Pure Frontend Mode
This project has been migrated to a **purely client-side architecture**. It no longer requires a Python backend or MongoDB connection. All "AI" features are simulated via a high-fidelity mock service in the frontend to ensure instant performance and zero setup hassle.
