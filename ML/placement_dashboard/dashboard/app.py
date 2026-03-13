"""
Advanced AI Career Guidance System — Streamlit Dashboard
13 tabs: Home, Prediction, Skill Gap, EDA, Feature Importance,
         Resume Analyzer, Mock Interview, Job Recommendations,
         Career Path, Compare, Coding Practice, Communication Practice, My Progress
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

# ── sys.path so `src` imports work when launched from project root ─────────
BASE_DIR = Path(__file__).resolve().parents[1]
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from src.data_preprocessing import DATA_PATH, load_dataset
from src.analytics import get_correlation_matrix, get_eda_summary, get_feature_importance, load_model_metrics
from src.skill_gap import detect_skill_gaps, skill_heatmap_data
from src.resume_analyzer import analyze_resume
from src.mock_interview import QUESTION_BANK, evaluate_answer, get_domains as iv_domains, get_questions
from src.job_recommender import recommend_jobs
from src.career_path import predict_career_path
from src.practice import (CODING_QUESTIONS, COMM_QUESTIONS,
                           evaluate_mcq, evaluate_open_answer,
                           get_coding_questions, get_comm_questions)
from src.coding_stats import fetch_hackerrank_stats, fetch_leetcode_stats
from src.predict import PredictionResult, predict_placement

# MongoDB - graceful fallback if not connected
try:
    from src.db import (authenticate_user, create_user, get_domain_progress,
                         get_streak, get_activity_timeline, save_practice_session)
    MONGO_OK = True
except Exception:
    MONGO_OK = False


# ── Streamlit config ───────────────────────────────────────────────────────
st.set_page_config(
    page_title="AI Career Guidance | Placement Prep",
    page_icon="🎓",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ── Custom CSS ─────────────────────────────────────────────────────────────
st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

html, body, [class*="css"] { font-family: 'Inter', sans-serif; }

.metric-card {
    background: linear-gradient(135deg, #1e1e2e 0%, #2d2d44 100%);
    border: 1px solid #44475a;
    border-radius: 16px;
    padding: 20px 24px;
    margin: 6px 0;
    text-align: center;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.metric-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.3); }
.metric-card .label { color: #8be9fd; font-size: 13px; font-weight: 500; letter-spacing: 0.5px; text-transform: uppercase; }
.metric-card .value { color: #f8f8f2; font-size: 28px; font-weight: 700; margin: 8px 0 0; }
.metric-card .sub { color: #6272a4; font-size: 12px; margin-top: 4px; }

.score-badge {
    display: inline-block;
    padding: 6px 16px;
    border-radius: 20px;
    font-weight: 600;
    font-size: 14px;
}
.badge-green { background: #28a745; color: white; }
.badge-yellow { background: #ffc107; color: #212529; }
.badge-red { background: #dc3545; color: white; }

.section-header {
    background: linear-gradient(90deg, #6272a4 0%, #bd93f9 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    font-size: 22px;
    font-weight: 700;
    margin-bottom: 16px;
}

.question-card {
    background: linear-gradient(135deg, #21213a 0%, #2a2a45 100%);
    border: 1px solid #44475a;
    border-left: 4px solid #bd93f9;
    border-radius: 12px;
    padding: 20px;
    margin: 12px 0;
}

.job-card {
    background: linear-gradient(135deg, #1a3a2a 0%, #1e2a3a 100%);
    border: 1px solid #50fa7b44;
    border-radius: 12px;
    padding: 16px 20px;
    margin: 8px 0;
    transition: transform 0.15s ease;
}
.job-card:hover { transform: translateX(4px); }

.career-card {
    background: linear-gradient(135deg, #2a1a3a 0%, #3a1a2a 100%);
    border: 2px solid #bd93f9;
    border-radius: 16px;
    padding: 24px;
    text-align: center;
}

.progress-bar-wrap {
    background: #2d2d44;
    border-radius: 8px;
    height: 14px;
    width: 100%;
    margin: 4px 0;
}
.progress-bar-inner {
    height: 14px;
    border-radius: 8px;
    background: linear-gradient(90deg, #50fa7b, #8be9fd);
    transition: width 0.5s ease;
}

.star { color: #f1fa8c; font-size: 18px; }
.tag {
    display: inline-block;
    background: #44475a;
    color: #f8f8f2;
    border-radius: 6px;
    padding: 3px 10px;
    font-size: 12px;
    margin: 2px;
}
</style>
""", unsafe_allow_html=True)


# ─────────────────────────────────────────────────────────────────────────────
# Session state helpers
# ─────────────────────────────────────────────────────────────────────────────

def ss(key, default=None):
    if key not in st.session_state:
        st.session_state[key] = default
    return st.session_state[key]


def _username() -> str | None:
    user = st.session_state.get("user")
    return user.get("username") if isinstance(user, dict) else (user.username if user else None)


# ─────────────────────────────────────────────────────────────────────────────
# Auth sidebar
# ─────────────────────────────────────────────────────────────────────────────

def render_sidebar_auth():
    st.sidebar.image("https://img.icons8.com/fluency/96/graduation-cap.png", width=64)
    st.sidebar.title("🎓 AI Career Hub")

    ss("user", None)

    if st.session_state.user:
        u = st.session_state.user
        name = u.get("full_name") if isinstance(u, dict) else u.full_name
        st.sidebar.success(f"👋 Welcome, **{name}**!")
        if st.sidebar.button("🚪 Log out", use_container_width=True):
            st.session_state.user = None
            st.rerun()
        return

    tab_in, tab_up = st.sidebar.tabs(["Sign In", "Sign Up"])

    with tab_in:
        uname = st.text_input("Username", key="li_u")
        pwd   = st.text_input("Password", type="password", key="li_p")
        if st.button("Sign In", use_container_width=True, key="li_btn"):
            if MONGO_OK:
                user = authenticate_user(uname.strip(), pwd)
                if user:
                    st.session_state.user = user
                    st.rerun()
                else:
                    st.error("Invalid credentials.")
            else:
                # Fallback: in-memory demo user
                if uname and pwd:
                    st.session_state.user = {"username": uname, "full_name": uname, "skills": "", "target_role": "", "domain": ""}
                    st.rerun()

    with tab_up:
        fn   = st.text_input("Full Name", key="su_fn")
        un   = st.text_input("Username", key="su_u")
        em   = st.text_input("Email", key="su_em")
        deg  = st.text_input("Degree / Major", key="su_deg")
        dom  = st.selectbox("Preferred Domain", ["Software Engineering","Data Science","Finance","Marketing","HR","Product Management"], key="su_dom")
        sk   = st.text_area("Skills (comma-separated)", key="su_sk")
        tr   = st.text_input("Target Role", key="su_tr")
        pw1  = st.text_input("Password", type="password", key="su_p1")
        pw2  = st.text_input("Confirm Password", type="password", key="su_p2")
        if st.button("Create Account", use_container_width=True, key="su_btn"):
            if pw1 != pw2:
                st.error("Passwords don't match.")
            elif not (fn and un and pw1):
                st.error("Name, username, and password are required.")
            elif MONGO_OK:
                ok, msg = create_user(un, pw1, fn, em, deg, sk, tr, dom)
                st.success(msg) if ok else st.error(msg)
            else:
                st.session_state.user = {"username": un, "full_name": fn, "skills": sk, "target_role": tr, "domain": dom}
                st.success("Account created (demo mode — MongoDB not connected).")
                st.rerun()


# ─────────────────────────────────────────────────────────────────────────────
# Helper: load dataset
# ─────────────────────────────────────────────────────────────────────────────

@st.cache_data(show_spinner=False)
def load_df():
    if DATA_PATH.exists():
        return load_dataset(DATA_PATH)
    return None


def _badge_html(score: float) -> str:
    cls = "badge-green" if score >= 70 else "badge-yellow" if score >= 45 else "badge-red"
    return f'<span class="score-badge {cls}">{score:.1f}%</span>'


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Home
# ─────────────────────────────────────────────────────────────────────────────

def tab_home(df):
    st.markdown('<p class="section-header">AI Career Guidance Dashboard</p>', unsafe_allow_html=True)
    st.markdown("Your personalised AI-powered placement prep assistant — predict readiness, detect skill gaps, practice, and grow.")

    metrics = load_model_metrics()
    placed_pct = 0
    if df is not None and "status" in df.columns:
        placed_pct = round(df["status"].str.lower().eq("placed").mean() * 100, 1)

    c1, c2, c3, c4 = st.columns(4)
    with c1:
        st.markdown(f"""<div class="metric-card"><div class="label">Dataset Size</div>
        <div class="value">{len(df) if df is not None else '—'}</div><div class="sub">students</div></div>""", unsafe_allow_html=True)
    with c2:
        st.markdown(f"""<div class="metric-card"><div class="label">Placement Rate</div>
        <div class="value">{placed_pct}%</div><div class="sub">in dataset</div></div>""", unsafe_allow_html=True)
    with c3:
        best_acc = metrics.get("best_accuracy", "—") if metrics else "—"
        st.markdown(f"""<div class="metric-card"><div class="label">Best Model Accuracy</div>
        <div class="value">{f'{float(best_acc)*100:.1f}%' if best_acc != '—' else '—'}</div><div class="sub">after tuning</div></div>""", unsafe_allow_html=True)
    with c4:
        best_m = metrics.get("best_model", "—") if metrics else "—"
        st.markdown(f"""<div class="metric-card"><div class="label">Champion Model</div>
        <div class="value" style="font-size:18px">{best_m.replace('_',' ').title() if best_m!='—' else '—'}</div></div>""", unsafe_allow_html=True)

    st.divider()

    if metrics:
        st.subheader("📊 Model Comparison")
        rows = []
        skip = {"best_model", "best_accuracy"}
        for mname, mdata in metrics.items():
            if mname in skip or not isinstance(mdata, dict):
                continue
            rows.append({
                "Model": mname.replace("_", " ").title(),
                "Test Accuracy": f"{mdata.get('test_accuracy', 0)*100:.2f}%",
                "CV Mean": f"{mdata.get('cv_mean', 0)*100:.2f}%",
                "CV Std": f"±{mdata.get('cv_std', 0)*100:.2f}%",
                "F1 Score": f"{mdata.get('f1_score', 0)*100:.2f}%",
            })
        if rows:
            st.dataframe(pd.DataFrame(rows), use_container_width=True, hide_index=True)

    if df is not None and "status" in df.columns:
        col_a, col_b = st.columns(2)
        with col_a:
            cnt = df["status"].value_counts()
            fig = px.pie(names=cnt.index, values=cnt.values, title="Placement Distribution",
                         color_discrete_sequence=["#50fa7b", "#ff5555"], hole=0.45)
            fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
            st.plotly_chart(fig, use_container_width=True)
        with col_b:
            if "domain" in df.columns:
                dom_cnt = df.groupby("domain")["status"].apply(lambda x: (x.str.lower()=="placed").mean()*100).reset_index()
                dom_cnt.columns = ["Domain", "Placement %"]
                fig2 = px.bar(dom_cnt, x="Domain", y="Placement %", title="Placement % by Domain",
                              color="Placement %", color_continuous_scale="Viridis")
                fig2.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
                st.plotly_chart(fig2, use_container_width=True)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Placement Prediction
# ─────────────────────────────────────────────────────────────────────────────

def tab_prediction(df):
    st.markdown('<p class="section-header">🎯 Placement Readiness Prediction</p>', unsafe_allow_html=True)
    st.info("Fill in your academic & skill details to get an AI-powered placement readiness score.")

    with st.form("pred_form"):
        c1, c2, c3 = st.columns(3)
        with c1:
            ssc_p    = st.number_input("SSC %", 0.0, 100.0, 70.0)
            hsc_p    = st.number_input("HSC %", 0.0, 100.0, 70.0)
            degree_p = st.number_input("Degree %", 0.0, 100.0, 65.0)
            cgpa     = st.number_input("CGPA", 0.0, 10.0, 7.5, step=0.1)
        with c2:
            etest_p  = st.number_input("Employability Test Score", 0.0, 100.0, 75.0)
            mba_p    = st.number_input("MBA %", 0.0, 100.0, 60.0)
            leetcode = st.number_input("LeetCode Solved", 0, 600, 100)
            hackerrank= st.number_input("HackerRank Score", 0.0, 100.0, 60.0)
        with c3:
            projects    = st.number_input("Projects", 0, 15, 3, step=1)
            internships = st.number_input("Internships", 0, 10, 1, step=1)
            technical_score = st.slider("Technical Score", 0, 100, 65)
            comm_score  = st.slider("Communication Score", 0, 100, 60)
            soft_skills = st.slider("Soft Skills Score", 0, 100, 65)

        c4, c5 = st.columns(2)
        with c4:
            gender  = st.selectbox("Gender", ["M","F"])
            ssc_b   = st.selectbox("SSC Board", ["Central","Others"])
            hsc_b   = st.selectbox("HSC Board", ["Central","Others"])
            hsc_s   = st.selectbox("HSC Specialisation", ["Commerce","Science","Arts"])
        with c5:
            degree_t = st.selectbox("Degree Type", ["Sci&Tech","Comm&Mgmt","Others"])
            workex   = st.selectbox("Work Experience", ["Yes","No"])
            spec     = st.selectbox("MBA Specialisation", ["Mkt&HR","Mkt&Fin"])

        submitted = st.form_submit_button("🚀 Predict Placement Readiness", use_container_width=True)

    if submitted:
        inp = {
            "gender": gender, "ssc_p": ssc_p, "ssc_b": ssc_b,
            "hsc_p": hsc_p, "hsc_b": hsc_b, "hsc_s": hsc_s,
            "degree_p": degree_p, "degree_t": degree_t, "workex": workex,
            "etest_p": etest_p, "specialisation": spec, "mba_p": mba_p,
            "cgpa": cgpa, "leetcode_score": leetcode, "hackerrank_score": hackerrank,
            "projects": projects, "internships": internships,
            "soft_skills_score": soft_skills, "technical_score": technical_score,
            "communication_score": comm_score,
        }
        try:
            result: PredictionResult = predict_placement(inp)
            pct = result.probability * 100

            label = "✅ Placement Ready!" if result.placed else "⚠️ Needs Improvement"
            color = "#50fa7b" if result.placed else "#ffb86c"

            col_g, col_t = st.columns([1, 1])
            with col_g:
                gauge = go.Figure(go.Indicator(
                    mode="gauge+number+delta",
                    value=pct,
                    number={"suffix": "%", "font": {"size": 36, "color": color}},
                    title={"text": "Placement Readiness", "font": {"size": 16, "color": "#f8f8f2"}},
                    delta={"reference": 70, "valueformat": ".1f"},
                    gauge={
                        "axis": {"range": [0, 100], "tickcolor": "#6272a4"},
                        "bar": {"color": color, "thickness": 0.3},
                        "bgcolor": "#21213a",
                        "bordercolor": "#44475a",
                        "steps": [
                            {"range": [0, 40], "color": "#ff555533"},
                            {"range": [40, 70], "color": "#ffb86c33"},
                            {"range": [70, 100], "color": "#50fa7b33"},
                        ],
                        "threshold": {"line": {"color": "#ff5555", "width": 3}, "value": 70},
                    },
                ))
                gauge.update_layout(paper_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2", height=280, margin=dict(t=60,b=0,l=30,r=30))
                st.plotly_chart(gauge, use_container_width=True)

            with col_t:
                st.markdown(f"### {label}")
                st.markdown(f"**Readiness Score:** {pct:.2f}%")
                st.markdown(f"**Confidence:** {max(result.raw_proba)*100:.1f}%")
                if result.placed:
                    st.success("You're on track for placement! Keep polishing your skills.")
                else:
                    st.warning("Focus on weak areas below to improve your chances.")

            # Skill gap on the same inputs
            if df is not None:
                gaps, suggestions = detect_skill_gaps(inp, df)
                if suggestions:
                    st.subheader("🔍 Detected Skill Gaps")
                    hm = skill_heatmap_data(gaps)
                    fig = px.bar(hm, x="Skill", y=["Student Score", "Dataset Average"],
                                 barmode="group", title="Your Scores vs Dataset Average",
                                 color_discrete_sequence=["#ff5555", "#50fa7b"])
                    fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
                    st.plotly_chart(fig, use_container_width=True)
                    for s in suggestions:
                        st.markdown(s)

        except FileNotFoundError as e:
            st.error(f"Model not found. Run training first: `python -m src.train_model`\n\n{e}")


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Skill Gap
# ─────────────────────────────────────────────────────────────────────────────

def tab_skill_gap(df):
    st.markdown('<p class="section-header">🔍 AI Skill Gap Detector</p>', unsafe_allow_html=True)
    if df is None:
        st.warning("Dataset not found.")
        return

    st.info("Enter your scores to see which skills need the most improvement.")
    with st.form("sg_form"):
        c1, c2, c3 = st.columns(3)
        with c1:
            cgpa  = st.number_input("CGPA (out of 10)", 0.0, 10.0, 7.0, step=0.1)
            ssc_p = st.number_input("SSC %", 0.0, 100.0, 65.0)
            hsc_p = st.number_input("HSC %", 0.0, 100.0, 65.0)
            degree_p = st.number_input("Degree %", 0.0, 100.0, 60.0)
        with c2:
            etest  = st.number_input("Employability Test Score", 0.0, 100.0, 60.0)
            mba_p  = st.number_input("MBA %", 0.0, 100.0, 55.0)
            lc     = st.number_input("LeetCode Solved", 0, 600, 80)
            hr_sc  = st.number_input("HackerRank Score", 0.0, 100.0, 50.0)
        with c3:
            proj   = st.number_input("Projects", 0, 15, 2, step=1)
            intern = st.number_input("Internships", 0, 10, 0, step=1)
            tech   = st.slider("Technical Score", 0, 100, 55)
            comm   = st.slider("Communication Score", 0, 100, 55)
            soft   = st.slider("Soft Skills Score", 0, 100, 55)
        detect = st.form_submit_button("🔍 Detect Skill Gaps", use_container_width=True)

    if detect:
        inp = {"cgpa": cgpa, "ssc_p": ssc_p, "hsc_p": hsc_p, "degree_p": degree_p,
               "etest_p": etest, "mba_p": mba_p, "leetcode_score": lc,
               "hackerrank_score": hr_sc, "projects": proj, "internships": intern,
               "technical_score": tech, "communication_score": comm, "soft_skills_score": soft}
        gaps, suggestions = detect_skill_gaps(inp, df)

        if not gaps:
            st.success("🌟 No significant skill gaps found! Your scores are above average across all areas.")
        else:
            hm = skill_heatmap_data(gaps)

            # Heatmap-style bar
            fig = px.bar(hm.sort_values("Gap %", ascending=True), x="Gap %", y="Skill",
                         orientation="h", title="Skill Gap Severity (% below average)",
                         color="Gap %", color_continuous_scale="RdYlGn_r",
                         text="Gap %")
            fig.update_traces(texttemplate='%{text:.1f}%')
            fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2", height=400)
            st.plotly_chart(fig, use_container_width=True)

            # Radar chart
            categories = hm["Skill"].tolist()
            student_vals = hm["Student Score"].tolist()
            avg_vals = hm["Dataset Average"].tolist()
            fig2 = go.Figure()
            fig2.add_trace(go.Scatterpolar(r=student_vals, theta=categories, fill="toself", name="You", line_color="#ff5555"))
            fig2.add_trace(go.Scatterpolar(r=avg_vals, theta=categories, fill="toself", name="Average", line_color="#50fa7b", opacity=0.5))
            fig2.update_layout(polar=dict(bgcolor="#21213a"), paper_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2", title="Radar: You vs Average")
            st.plotly_chart(fig2, use_container_width=True)

            st.subheader("📌 Personalised Improvement Suggestions")
            for s in suggestions:
                st.markdown(s)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: EDA
# ─────────────────────────────────────────────────────────────────────────────

def tab_eda(df):
    st.markdown('<p class="section-header">📊 Exploratory Data Analysis</p>', unsafe_allow_html=True)
    if df is None:
        st.warning("Dataset not found.")
        return

    summary = get_eda_summary(df)
    rows, cols = summary["shape"]
    c1, c2, c3 = st.columns(3)
    c1.metric("Rows", rows)
    c2.metric("Columns", cols)
    c3.metric("Missing Values", sum(summary["missing"].values()))

    st.subheader("Dataset Preview")
    st.dataframe(df.head(20), use_container_width=True)

    col_a, col_b = st.columns(2)
    with col_a:
        corr = get_correlation_matrix(df)
        fig = px.imshow(corr, color_continuous_scale="RdBu_r", title="Correlation Heatmap",
                        aspect="auto", zmin=-1, zmax=1)
        fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
        st.plotly_chart(fig, use_container_width=True)

    with col_b:
        num_cols = df.select_dtypes(include="number").columns.tolist()
        sel_col = st.selectbox("Select column for distribution", num_cols, key="eda_col")
        fig2 = px.histogram(df, x=sel_col, color="status" if "status" in df.columns else None,
                            nbins=30, barmode="overlay", title=f"Distribution: {sel_col}",
                            color_discrete_sequence=["#bd93f9","#50fa7b"])
        fig2.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
        st.plotly_chart(fig2, use_container_width=True)

    # Score columns by placement status
    score_cols = [c for c in ["ssc_p","hsc_p","degree_p","cgpa","etest_p","mba_p","technical_score","communication_score"] if c in df.columns]
    if score_cols and "status" in df.columns:
        grouped = df.groupby("status")[score_cols].mean().reset_index().melt(id_vars="status", var_name="Metric", value_name="Avg Score")
        fig3 = px.bar(grouped, x="Metric", y="Avg Score", color="status", barmode="group",
                      title="Average Scores by Placement Status",
                      color_discrete_sequence=["#ff5555","#50fa7b"])
        fig3.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
        st.plotly_chart(fig3, use_container_width=True)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Feature Importance
# ─────────────────────────────────────────────────────────────────────────────

def tab_feature_importance():
    st.markdown('<p class="section-header">📈 Feature Importance</p>', unsafe_allow_html=True)
    df_imp = get_feature_importance(top_n=20)
    if df_imp is None:
        st.warning("Train the model first: `python -m src.train_model`")
        return
    fig = px.bar(df_imp.sort_values("importance"), x="importance", y="feature", orientation="h",
                 title="Top Feature Importances (from best model)",
                 color="importance", color_continuous_scale="Viridis", text_auto=".3f")
    fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2", height=600)
    st.plotly_chart(fig, use_container_width=True)

    metrics = load_model_metrics()
    if metrics:
        st.subheader("Model Metrics Detail")
        st.json({k: v for k, v in metrics.items() if isinstance(v, dict)})


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Resume Analyzer
# ─────────────────────────────────────────────────────────────────────────────

def tab_resume():
    st.markdown('<p class="section-header">📄 AI Resume Analyzer</p>', unsafe_allow_html=True)
    st.info("Paste your resume text below for AI-driven feedback.")

    resume_text = st.text_area("Paste Resume Text Here", height=300, placeholder="Education, experience, skills, projects...", key="resume_input")
    if st.button("🔍 Analyze Resume", use_container_width=True):
        if not resume_text.strip():
            st.warning("Please paste some resume text first.")
            return
        result = analyze_resume(resume_text)

        c1, c2 = st.columns([1, 2])
        with c1:
            score = result["overall_score"]
            fig = go.Figure(go.Indicator(
                mode="gauge+number",
                value=score,
                number={"suffix": "/100", "font": {"size": 32}},
                title={"text": "Resume Score"},
                gauge={
                    "axis": {"range": [0,100]},
                    "bar": {"color": "#50fa7b" if score>=70 else "#ffb86c" if score>=45 else "#ff5555"},
                    "steps": [
                        {"range":[0,40],"color":"#ff555522"},
                        {"range":[40,70],"color":"#ffb86c22"},
                        {"range":[70,100],"color":"#50fa7b22"},
                    ],
                },
            ))
            fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2", height=260, margin=dict(t=60))
            st.plotly_chart(fig, use_container_width=True)
            st.markdown(f"**Word Count:** {result['word_count']}")

        with c2:
            bd = result["breakdown"]
            fig2 = go.Figure(go.Bar(x=list(bd.values()), y=list(bd.keys()), orientation="h",
                                     marker_color=["#50fa7b","#8be9fd","#ffb86c","#bd93f9","#ff79c6"],
                                     text=[f"{v}/{{'Technical Skills':30,'Education':20,'Experience':25,'Projects':15,'Soft Skills':10}[k]}" for k,v in bd.items()]))
            fig2.update_layout(title="Score Breakdown", paper_bgcolor="rgba(0,0,0,0)",
                               plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2", xaxis_range=[0,35])
            st.plotly_chart(fig2, use_container_width=True)

        if result["strengths"]:
            st.subheader("💪 Strengths")
            for s in result["strengths"]: st.markdown(s)
        if result["feedback"]:
            st.subheader("📌 Improvement Tips")
            for f in result["feedback"]: st.markdown(f)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Mock Interview
# ─────────────────────────────────────────────────────────────────────────────

def tab_mock_interview():
    st.markdown('<p class="section-header">🎤 AI Mock Interview</p>', unsafe_allow_html=True)
    domains = iv_domains()
    col1, col2 = st.columns(2)
    domain   = col1.selectbox("Select Domain", domains, key="iv_domain")
    diff     = col2.selectbox("Difficulty", ["All","Easy","Medium","Hard"], key="iv_diff")

    questions = get_questions(domain, diff if diff != "All" else None)
    if not questions:
        st.info("No questions for this filter.")
        return

    q_labels = [f"Q{i+1}: {q['question'][:80]}..." for i, q in enumerate(questions)]
    sel_idx  = st.selectbox("Select Question", range(len(questions)), format_func=lambda i: q_labels[i], key="iv_q")
    q = questions[sel_idx]

    st.markdown(f"""<div class="question-card">
    <strong>Q: {q['question']}</strong><br>
    <span class="tag">{domain}</span> <span class="tag">{q['difficulty']}</span>
    </div>""", unsafe_allow_html=True)

    answer = st.text_area("Your Answer", height=150, placeholder="Type your answer here...", key="iv_ans")
    if st.button("📤 Submit Answer", use_container_width=True):
        if not answer.strip():
            st.warning("Please type an answer.")
            return
        res = evaluate_answer(domain, q["id"], answer)
        score = res["score"]
        c1, c2 = st.columns([1,2])
        with c1:
            st.markdown(f"### Score: {_badge_html(score)}", unsafe_allow_html=True)
            st.markdown(f"**{res['quality']}**")
        with c2:
            if res['matched_keywords']:
                st.success(f"Keywords matched: {', '.join(res['matched_keywords'])}")
            if res['missing_keywords']:
                st.warning(f"Missing keywords: {', '.join(res['missing_keywords'][:6])}")
        st.info(f"💡 **Tip:** {res['tip']}")


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Job Recommendations
# ─────────────────────────────────────────────────────────────────────────────

def tab_jobs():
    st.markdown('<p class="section-header">💼 Job Recommendations</p>', unsafe_allow_html=True)
    skills_input = st.text_area("Your Skills (free text)", placeholder="python machine learning data analysis sql projects...", height=100)
    domain_pref  = st.selectbox("Domain Filter", ["All","Software Engineering","Data Science","Finance","Marketing","HR","Product Management"])
    if st.button("🔍 Find Jobs", use_container_width=True):
        if not skills_input.strip():
            st.warning("Enter at least some skills.")
            return
        recs = recommend_jobs(skills_input, domain_pref if domain_pref != "All" else None)
        for i, job in enumerate(recs, 1):
            match = job["match_pct"]
            color = "#50fa7b" if match >= 60 else "#ffb86c" if match >= 35 else "#ff5555"
            st.markdown(f"""<div class="job-card">
            <strong style="font-size:16px">#{i} {job['role']}</strong>
            <span style="float:right; color:{color}; font-weight:700">{match}% match</span><br>
            <span class="tag">{job['domain']}</span>&nbsp;
            <span class="tag">💰 {job['salary']}</span><br>
            <small style="color:#6272a4">{job['description']}</small>
            </div>""", unsafe_allow_html=True)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Career Path
# ─────────────────────────────────────────────────────────────────────────────

def tab_career_path():
    st.markdown('<p class="section-header">🗺️ Career Path Prediction</p>', unsafe_allow_html=True)
    with st.form("cp_form"):
        c1, c2, c3 = st.columns(3)
        with c1:
            cgpa   = st.number_input("CGPA", 0.0, 10.0, 7.5, step=0.1)
            degree = st.number_input("Degree %", 0.0, 100.0, 70.0)
            mba_p  = st.number_input("MBA %", 0.0, 100.0, 60.0)
        with c2:
            tech   = st.slider("Technical Score", 0, 100, 65)
            lc     = st.number_input("LeetCode Solved", 0, 600, 150)
            proj   = st.number_input("Projects", 0, 15, 3)
            intern = st.number_input("Internships", 0, 10, 1)
        with c3:
            etest  = st.number_input("Employability Test Score", 0.0, 100.0, 70.0)
            comm   = st.slider("Communication Score", 0, 100, 65)
            soft   = st.slider("Soft Skills Score", 0, 100, 65)
            hr_sc  = st.number_input("HackerRank Score", 0.0, 100.0, 55.0)
        predict_cp = st.form_submit_button("🗺️ Predict My Career Path", use_container_width=True)

    if predict_cp:
        inp = {"cgpa": cgpa, "degree_p": degree, "mba_p": mba_p,
               "technical_score": tech, "leetcode_score": lc,
               "projects": proj, "internships": intern,
               "etest_p": etest, "communication_score": comm,
               "soft_skills_score": soft, "hackerrank_score": hr_sc}
        paths = predict_career_path(inp)
        top = paths[0]

        st.markdown(f"""<div class="career-card">
        <h2 style="color:#bd93f9; margin:0">🏆 Best Fit: {top['path']}</h2>
        <h3 style="color:#f1fa8c">{top['score_pct']}% fit score</h3>
        <p style="color:#ccc">{top['description']}</p>
        <p>💰 <strong>Avg Salary:</strong> {top['avg_salary']}</p>
        </div>""", unsafe_allow_html=True)

        st.markdown("**🔑 Key Skills:** " + " ".join([f'<span class="tag">{s}</span>' for s in top["key_skills"]]), unsafe_allow_html=True)
        st.markdown("**🏢 Top Companies:** " + " ".join([f'<span class="tag">{c}</span>' for c in top["top_companies"]]), unsafe_allow_html=True)
        st.info(f"**📍 Roadmap:** {top['roadmap'][0]}")

        # All path comparison
        st.subheader("All Career Paths")
        path_df = pd.DataFrame([{"Path": p["path"], "Fit %": p["score_pct"]} for p in paths])
        fig = px.bar(path_df.sort_values("Fit %"), x="Fit %", y="Path", orientation="h",
                     color="Fit %", color_continuous_scale="Plasma", text="Fit %")
        fig.update_traces(texttemplate='%{text}%')
        fig.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
        st.plotly_chart(fig, use_container_width=True)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Compare Students
# ─────────────────────────────────────────────────────────────────────────────

def tab_compare(df):
    st.markdown('<p class="section-header">👥 Student Performance Comparison</p>', unsafe_allow_html=True)
    if df is None:
        st.warning("Dataset not found.")
        return

    score_cols = [c for c in ["ssc_p","hsc_p","degree_p","cgpa","etest_p","mba_p","technical_score","communication_score","soft_skills_score"] if c in df.columns]
    n_students = min(5, len(df))
    sample = df.sample(n_students, random_state=42).reset_index(drop=True)

    fig = go.Figure()
    colors = ["#bd93f9","#50fa7b","#ff5555","#ffb86c","#8be9fd"]
    for i, row in sample.iterrows():
        vals = [row[c] for c in score_cols]
        fig.add_trace(go.Bar(name=f"Student {i+1}", x=score_cols, y=vals, marker_color=colors[i % len(colors)]))
    fig.update_layout(barmode="group", title="Student Score Comparison",
                      paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
    st.plotly_chart(fig, use_container_width=True)

    # Scatter: CGPA vs tech score colored by placement
    if "cgpa" in df.columns and "technical_score" in df.columns and "status" in df.columns:
        fig2 = px.scatter(df, x="cgpa", y="technical_score", color="status",
                          size="projects" if "projects" in df.columns else None,
                          title="CGPA vs Technical Score (size = Projects)",
                          color_discrete_sequence=["#ff5555","#50fa7b"],
                          opacity=0.75)
        fig2.update_layout(paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2")
        st.plotly_chart(fig2, use_container_width=True)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Coding Practice
# ─────────────────────────────────────────────────────────────────────────────

def tab_coding_practice():
    st.markdown('<p class="section-header">💻 Coding Practice</p>', unsafe_allow_html=True)
    username = _username()
    if not username:
        st.info("Please sign in to track your progress.")

    col1, col2, col3 = st.columns(3)
    domain = col1.selectbox("Domain", list(CODING_QUESTIONS.keys()), key="cp_domain")
    diff   = col2.selectbox("Difficulty", ["All","Easy","Medium","Hard"], key="cp_diff")
    qtype  = col3.selectbox("Type", ["All","mcq","open"], key="cp_type")

    qs = get_coding_questions(domain, diff if diff != "All" else None)
    if qtype != "All":
        qs = [q for q in qs if q["type"] == qtype]

    if not qs:
        st.info("No questions match your filter. Try different options.")
        return

    q_labels = [f"Q{i+1} [{q['type'].upper()}][{q['difficulty']}]: {q['question'][:70]}..." for i, q in enumerate(qs)]
    sel_idx  = st.selectbox("Select Question", range(len(qs)), format_func=lambda i: q_labels[i], key="cp_sel")
    q = qs[sel_idx]

    st.markdown(f"""<div class="question-card">
    <strong>{q['question']}</strong><br>
    <span class="tag">{q['type'].upper()}</span> <span class="tag">{q['difficulty']}</span>
    </div>""", unsafe_allow_html=True)

    if q["type"] == "mcq":
        opts = q.get("options", [])
        letters = ["A","B","C","D"]
        choice = st.radio("Choose your answer:", [f"{letters[i]}: {opt}" for i, opt in enumerate(opts)], key=f"mcq_{q['id']}")
        selected_letter = choice[0] if choice else "A"
        if st.button("✅ Submit MCQ", use_container_width=True):
            res = evaluate_mcq(q, selected_letter)
            if res["is_correct"]:
                st.success(res["feedback"])
            else:
                st.error(res["feedback"])
            if username and MONGO_OK:
                save_practice_session(username, domain, "coding", q["id"], res["score"])
    else:
        answer = st.text_area("Your Answer", height=150, key=f"open_{q['id']}")
        if st.button("📤 Submit Answer", use_container_width=True):
            if not answer.strip():
                st.warning("Please provide an answer.")
                return
            res = evaluate_open_answer(q, answer)
            score = res["score"]
            st.markdown(f"**Score:** {_badge_html(score)} &nbsp; {res['feedback']}", unsafe_allow_html=True)
            if res["matched_keywords"]:
                st.success(f"Keywords matched: {', '.join(res['matched_keywords'])}")
            if res["missing_keywords"]:
                st.warning(f"Missed: {', '.join(res['missing_keywords'][:5])}")
            st.info(f"💡 {res['tip']}")
            if username and MONGO_OK:
                save_practice_session(username, domain, "coding", q["id"], score)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: Communication Practice
# ─────────────────────────────────────────────────────────────────────────────

def tab_comm_practice():
    st.markdown('<p class="section-header">🗣️ Communication Practice</p>', unsafe_allow_html=True)
    username = _username()
    if not username:
        st.info("Please sign in to track your progress.")

    col1, col2 = st.columns(2)
    domain = col1.selectbox("Domain", list(COMM_QUESTIONS.keys()), key="comm_domain")
    diff   = col2.selectbox("Difficulty", ["All","Easy","Medium","Hard"], key="comm_diff")

    qs = get_comm_questions(domain, diff if diff != "All" else None)
    if not qs:
        st.info("No questions available.")
        return

    q_labels = [f"Q{i+1} [{q['difficulty']}]: {q['question'][:70]}..." for i, q in enumerate(qs)]
    sel_idx  = st.selectbox("Select Question", range(len(qs)), format_func=lambda i: q_labels[i], key="comm_sel")
    q = qs[sel_idx]

    st.markdown(f"""<div class="question-card">
    <strong>❓ {q['question']}</strong>
    </div>""", unsafe_allow_html=True)

    st.markdown(f"""**📝 STAR Framework Prompt:**
> {q['star_prompt']}""")

    answer = st.text_area("Your Answer (use STAR method)", height=180, key=f"comm_{q['id']}")

    if st.button("📤 Submit Answer", use_container_width=True):
        if not answer.strip():
            st.warning("Please type an answer.")
            return
        res = evaluate_open_answer(q, answer)
        score = res["score"]
        c1, c2 = st.columns([1,2])
        with c1:
            st.markdown(f"### {_badge_html(score)}", unsafe_allow_html=True)
            st.markdown(f"**{res['feedback']}**")
        with c2:
            if res["matched_keywords"]:
                st.success(f"Good keywords: {', '.join(res['matched_keywords'])}")
            if res["missing_keywords"]:
                st.warning(f"Could also mention: {', '.join(res['missing_keywords'][:5])}")
        st.info(f"💡 **Tip:** {q.get('tip', res.get('tip', ''))}")
        if username and MONGO_OK:
            save_practice_session(username, domain, "communication", q["id"], score)


# ─────────────────────────────────────────────────────────────────────────────
# TAB: My Progress
# ─────────────────────────────────────────────────────────────────────────────

def tab_my_progress():
    st.markdown('<p class="section-header">📅 My Progress</p>', unsafe_allow_html=True)
    username = _username()

    if not username:
        st.warning("Sign in to track and view your progress.")
        return

    if not MONGO_OK:
        st.error("MongoDB not connected. Progress tracking requires a running MongoDB instance.")
        st.code("mongod --dbpath ./data/mongo", language="bash")
        return

    streak = get_streak(username)
    domain_prog = get_domain_progress(username)
    timeline = get_activity_timeline(username)

    # KPIs
    total_sessions = sum(v["attempts"] for v in domain_prog.values()) if domain_prog else 0
    avg_overall = (sum(v["avg_score"] * v["attempts"] for v in domain_prog.values()) / total_sessions
                   if total_sessions > 0 else 0)
    weak_domains = [d for d, v in domain_prog.items() if v.get("is_weak")]

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("🔥 Streak", f"{streak} days")
    c2.metric("📝 Total Sessions", total_sessions)
    c3.metric("⭐ Average Score", f"{avg_overall:.1f}%")
    c4.metric("⚠️ Weak Domains", len(weak_domains))

    st.divider()

    if not domain_prog:
        st.info("No practice sessions yet. Start practising in the Coding or Communication tabs!")
        return

    # Per-domain progress bars
    st.subheader("Domain Progress")
    for domain, data in sorted(domain_prog.items()):
        col_a, col_b = st.columns([3, 1])
        with col_a:
            bar_w = min(data["avg_score"], 100)
            color = "#50fa7b" if bar_w >= 70 else "#ffb86c" if bar_w >= 45 else "#ff5555"
            label_color = "#ff5555" if data.get("is_weak") else "#f8f8f2"
            st.markdown(f"""
            <div style="margin-bottom:12px">
              <div style="display:flex; justify-content:space-between">
                <span style="color:{label_color}; font-weight:600">{domain} {'⚠️' if data.get('is_weak') else ''}</span>
                <span style="color:#8be9fd">{data['avg_score']}%</span>
              </div>
              <div class="progress-bar-wrap">
                <div class="progress-bar-inner" style="width:{bar_w}%; background: linear-gradient(90deg, {color}, {color}88)"></div>
              </div>
            </div>""", unsafe_allow_html=True)
        with col_b:
            st.markdown(f"**{data['attempts']}** sessions<br>📻 Coding: {data['avg_coding']}%<br>💬 Comm: {data['avg_communication']}%", unsafe_allow_html=True)

    # Timeline chart
    if timeline:
        st.subheader("📈 Activity Timeline")
        tdf = pd.DataFrame(timeline)
        fig = go.Figure()
        fig.add_trace(go.Scatter(x=tdf["date"], y=tdf["avg_score"], mode="lines+markers",
                                  name="Avg Score", line=dict(color="#bd93f9", width=2.5),
                                  marker=dict(size=8, color="#ff79c6")))
        fig.add_trace(go.Bar(x=tdf["date"], y=tdf["attempts"], name="Sessions",
                              marker_color="#50fa7b44", yaxis="y2"))
        fig.update_layout(
            paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", font_color="#f8f8f2",
            yaxis=dict(title="Avg Score (%)", range=[0,105]),
            yaxis2=dict(title="Sessions", overlaying="y", side="right"),
            legend=dict(orientation="h"),
        )
        st.plotly_chart(fig, use_container_width=True)

    # Weak domain suggestions
    if weak_domains:
        st.warning(f"⚠️ Weak domains (avg < 50%): **{', '.join(weak_domains)}**. Focus more practice here!")

    # Coding platform stats
    st.subheader("🖥️ Coding Platform Stats (Demo)")
    lc = fetch_leetcode_stats(username)
    hr = fetch_hackerrank_stats(username)
    lc_col, hr_col = st.columns(2)
    with lc_col:
        st.markdown("**LeetCode**")
        st.metric("Total Solved", lc["solved_total"])
        st.metric("Streak", f"{lc['streak_days']} days")
        st.metric("Ranking", lc["ranking"])
    with hr_col:
        st.markdown("**HackerRank**")
        st.metric("Challenges Solved", hr["solved_challenges"])
        st.metric("Certificates", hr["certificates"])
        st.metric("Star Rating", f"{'⭐' * int(hr['star_rating'])} {hr['star_rating']}")


# ─────────────────────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────────────────────

def main():
    render_sidebar_auth()
    df = load_df()

    tab_labels = [
        "🏠 Home",
        "🎯 Prediction",
        "🔍 Skill Gap",
        "📊 EDA",
        "📈 Feature Importance",
        "📄 Resume",
        "🎤 Mock Interview",
        "💼 Jobs",
        "🗺️ Career Path",
        "👥 Compare",
        "💻 Coding Practice",
        "🗣️ Comm Practice",
        "📅 My Progress",
    ]

    tabs = st.tabs(tab_labels)

    with tabs[0]:  tab_home(df)
    with tabs[1]:  tab_prediction(df)
    with tabs[2]:  tab_skill_gap(df)
    with tabs[3]:  tab_eda(df)
    with tabs[4]:  tab_feature_importance()
    with tabs[5]:  tab_resume()
    with tabs[6]:  tab_mock_interview()
    with tabs[7]:  tab_jobs()
    with tabs[8]:  tab_career_path()
    with tabs[9]:  tab_compare(df)
    with tabs[10]: tab_coding_practice()
    with tabs[11]: tab_comm_practice()
    with tabs[12]: tab_my_progress()


if __name__ == "__main__":
    main()
