import React, { useRef } from 'react';

const Landing = ({ onLoginClick }) => {
  const featuresRef = useRef(null);

  const handleWalkthroughClick = () => {
    featuresRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-white text-black">
      <div className="max-w-4xl w-full text-center space-y-12 mt-20">
        <header className="space-y-4">
          <h1 className="text-6xl font-extrabold tracking-tight">
            AI Career <span className="text-accents-4">Guidance</span>
          </h1>
          <p className="text-xl text-accents-5 max-w-2xl mx-auto leading-relaxed">
            The intelligent platform to analyze placement readiness, discover skill gaps,
            and accelerate your career path with industry-grade AI.
          </p>
        </header>

        <section ref={featuresRef} className="grid md:grid-cols-3 gap-8 pt-10">
          {[
            { title: 'AI Prediction', desc: 'Predict placement success based on CGPA and skills.' },
            { title: 'Skill Analysis', desc: 'Detect gaps and get a personalized learning roadmap.' },
            { title: 'Resume Lab', desc: 'Optimize your CV with NLP-powered technical scoring.' }
          ].map((feature, i) => (
            <div key={i} className="p-8 border border-accents-2 rounded-xl text-left hover:border-black transition-colors">
              <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
              <p className="text-accents-5 text-sm">{feature.desc}</p>
            </div>
          ))}
        </section>

        <div className="flex items-center justify-center gap-4 pt-8">
          <button onClick={onLoginClick} className="btn-primary text-lg px-12">
            Get Started
          </button>
          <button onClick={handleWalkthroughClick} className="btn-secondary text-lg px-12">
            View Walkthrough
          </button>
        </div>

        <footer className="pt-24 border-t border-accents-1">
          <div className="flex items-center justify-center gap-8 text-sm text-accents-4">
            <span>AI Placement Trainer</span>
            <span className="w-1 h-1 bg-accents-2 rounded-full"></span>
            <span>Pure Frontend Edition 2026</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Landing;
