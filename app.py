import io
import altair as alt
import pandas as pd
import streamlit as st
from PIL import Image
from inference import LowLightRestorer

# ---------------------------------------------------------------------------
# Page Configuration
# ---------------------------------------------------------------------------
st.set_page_config(
    page_title="LuxAdapt Studio | Low-Light Restoration",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ---------------------------------------------------------------------------
# Inline SVG Icon Assets (Single-line, stroke-based, strict no-emoji)
# ---------------------------------------------------------------------------
SVG_APERTURE_LOGO = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="14.31" y1="8" x2="20.05" y2="17.94"/><line x1="9.69" y1="8" x2="21.17" y2="8"/><line x1="7.38" y1="12" x2="13.12" y2="2.06"/><line x1="9.69" y1="16" x2="3.95" y2="6.06"/><line x1="14.31" y1="16" x2="2.83" y2="16"/><line x1="16.62" y1="12" x2="10.88" y2="21.94"/></svg>'
SVG_SETTINGS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>'
SVG_INFO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
SVG_GATE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>'
SVG_UNCERTAINTY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'
SVG_STEPS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
SVG_LATENCY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
SVG_IMAGE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>'
SVG_ENHANCED = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>'
SVG_DROPZONE = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>'
SVG_KPI_SPEED = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
SVG_KPI_SSIM = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>'
SVG_KPI_LPIPS = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>'
SVG_COMPARE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>'


# ---------------------------------------------------------------------------
# Custom Design System: CSS Injection
# ---------------------------------------------------------------------------
CSS_STYLES = """<style>
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

:root {
    --bg-main: #09090B;
    --bg-surface: #111217;
    --bg-card: #14161D;
    --bg-card-subtle: #0E1017;
    --border-subtle: #232632;
    --border-hover: #313545;
    --text-primary: #F4F4F5;
    --text-secondary: #D1D5DB;
    --text-muted: #9CA3AF;
    --accent-amber: #F59E0B;
    --accent-emerald: #10B981;
    --accent-indigo: #6366F1;
    --accent-slate: #64748B;
}

html, body, [class*="st-emotion-cache"], .stApp {
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
    background-color: var(--bg-main) !important;
    color: var(--text-primary) !important;
}

header[data-testid="stHeader"] {
    background: transparent !important;
}
div[data-testid="stDecoration"] {
    display: none !important;
}
footer {
    display: none !important;
}
#MainMenu {
    visibility: hidden;
}

.block-container {
    padding-top: 1.25rem !important;
    padding-bottom: 3.5rem !important;
    max-width: 1320px;
}

.mono-val {
    font-family: 'JetBrains Mono', monospace !important;
}

section[data-testid="stSidebar"] {
    background-color: var(--bg-surface) !important;
    border-right: 1px solid var(--border-subtle) !important;
}
section[data-testid="stSidebar"] .block-container {
    padding-top: 1.75rem !important;
    padding-left: 1.25rem !important;
    padding-right: 1.25rem !important;
}

.stTabs [data-baseweb="tab-list"] {
    gap: 2.5rem;
    background-color: transparent !important;
    border-bottom: 1px solid var(--border-subtle) !important;
    padding-bottom: 2px;
    margin-bottom: 1.5rem;
}
.stTabs [data-baseweb="tab"] {
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 0.92rem !important;
    font-weight: 500 !important;
    color: var(--text-muted) !important;
    border: none !important;
    background-color: transparent !important;
    padding: 0.75rem 0.25rem !important;
}
.stTabs [data-baseweb="tab"]:hover {
    color: var(--text-primary) !important;
}
.stTabs [aria-selected="true"] {
    color: var(--text-primary) !important;
    font-weight: 600 !important;
    border-bottom: 2px solid var(--accent-indigo) !important;
}

.telemetry-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 12px;
    padding: 16px 18px;
    position: relative;
    overflow: hidden;
    min-height: 110px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}
.telemetry-card::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: 3.5px;
}
.card-emerald::before { background: var(--accent-emerald); }
.card-amber::before { background: var(--accent-amber); }
.card-indigo::before { background: var(--accent-indigo); }
.card-slate::before { background: var(--accent-slate); }

.telemetry-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.telemetry-label {
    font-size: 0.70rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    gap: 6px;
}
.telemetry-value {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.35rem;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.02em;
    margin-top: 4px;
}
.telemetry-subtext {
    font-size: 0.72rem;
    color: var(--text-muted);
    margin-top: 4px;
}

.status-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 0.68rem;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 9999px;
}
.badge-emerald {
    background: rgba(16, 185, 129, 0.12);
    color: #10B981;
    border: 1px solid rgba(16, 185, 129, 0.25);
}
.badge-amber {
    background: rgba(245, 158, 11, 0.12);
    color: #F59E0B;
    border: 1px solid rgba(245, 158, 11, 0.25);
}
.badge-slate {
    background: rgba(99, 102, 241, 0.12);
    color: #818CF8;
    border: 1px solid rgba(99, 102, 241, 0.25);
}

.viewport-box {
    background: var(--bg-card-subtle);
    border: 1px solid var(--border-subtle);
    border-radius: 12px;
    overflow: hidden;
    margin-top: 0.5rem;
    margin-bottom: 0.75rem;
}
.viewport-bar {
    background: #141620;
    border-bottom: 1px solid var(--border-subtle);
    padding: 9px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.viewport-title {
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    gap: 6px;
}
.viewport-tag {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.70rem;
    color: #9CA3AF;
    background: #1A1D27;
    border: 1px solid #282C3D;
    padding: 2px 7px;
    border-radius: 4px;
}

.empty-state-box {
    background: var(--bg-card);
    border: 1.5px dashed var(--border-subtle);
    border-radius: 14px;
    padding: 44px 28px;
    text-align: center;
    margin: 1.25rem 0;
}
.empty-state-icon {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: #1C1F2B;
    border: 1px solid #282C3D;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--accent-indigo);
    margin: 0 auto 14px auto;
}
.empty-state-heading {
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 6px;
}
.empty-state-desc {
    font-size: 0.82rem;
    color: var(--text-muted);
    max-width: 560px;
    margin: 0 auto 18px auto;
    line-height: 1.5;
}
.empty-pills {
    display: flex;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
}
.empty-pill {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.70rem;
    color: #9CA3AF;
    background: #181B24;
    border: 1px solid var(--border-subtle);
    padding: 4px 10px;
    border-radius: 6px;
}

.sidebar-ref-card {
    background: #14161F;
    border: 1px solid var(--border-subtle);
    border-radius: 10px;
    padding: 13px 14px;
    margin-top: 20px;
}
.sidebar-ref-title {
    font-size: 0.70rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
}
.sidebar-ref-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.75rem;
    padding: 5px 0;
    color: var(--text-secondary);
    border-bottom: 1px solid #1C202C;
}
.sidebar-ref-row:last-child {
    border-bottom: none;
}
.sidebar-ref-val {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.74rem;
    color: var(--accent-amber);
    font-weight: 500;
}

.kpi-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 1.5rem;
}
.kpi-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 12px;
    padding: 18px 20px;
    position: relative;
    overflow: hidden;
}
.kpi-card::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: 3.5px;
}
.kpi-emerald::before { background: var(--accent-emerald); }
.kpi-indigo::before { background: var(--accent-indigo); }
.kpi-amber::before { background: var(--accent-amber); }

.kpi-label {
    font-size: 0.70rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
}
.kpi-number {
    font-family: 'JetBrains Mono', monospace;
    font-size: 1.85rem;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: -0.03em;
    line-height: 1.1;
}
.kpi-desc {
    font-size: 0.75rem;
    color: var(--text-muted);
    margin-top: 6px;
    line-height: 1.4;
}

.comp-box {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 14px;
    padding: 20px 22px;
    margin-top: 1.5rem;
    margin-bottom: 12px;
}

div.stButton > button {
    background-color: #171A24 !important;
    color: var(--text-primary) !important;
    border: 1px solid #2B3042 !important;
    border-radius: 8px !important;
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-weight: 600 !important;
    font-size: 0.88rem !important;
    padding: 0.5rem 1.25rem !important;
    transition: all 0.15s ease !important;
}
div.stButton > button:hover {
    background-color: var(--accent-indigo) !important;
    border-color: var(--accent-indigo) !important;
    color: #FFFFFF !important;
}

div[data-testid="stDownloadButton"] > button {
    background-color: #151822 !important;
    color: var(--text-primary) !important;
    border: 1px solid #2A2F40 !important;
    border-radius: 8px !important;
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-weight: 600 !important;
    font-size: 0.82rem !important;
    padding: 0.45rem 1rem !important;
    transition: all 0.15s ease !important;
}
div[data-testid="stDownloadButton"] > button:hover {
    background-color: #1F2433 !important;
    border-color: var(--accent-indigo) !important;
    color: #FFFFFF !important;
}
</style>"""

st.markdown(CSS_STYLES, unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Model Resource Loader (Preserved intact)
# ---------------------------------------------------------------------------
@st.cache_resource
def load_restorer():
    return LowLightRestorer(ckpt_path="cond_diff_v2_ema_epoch_100.pth", img_size=128)


# ---------------------------------------------------------------------------
# Studio Header Bar (Clean zero-indent HTML)
# ---------------------------------------------------------------------------
HEADER_HTML = f"""<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #232632;padding-bottom:1.15rem;margin-bottom:1.4rem;">
<div style="display:flex;align-items:center;gap:14px;">
<div style="width:44px;height:44px;border-radius:11px;background:linear-gradient(135deg,rgba(99,102,241,0.18),rgba(245,158,11,0.14));border:1px solid #2C3042;display:flex;align-items:center;justify-content:center;color:#F59E0B;">
{SVG_APERTURE_LOGO}
</div>
<div>
<div style="font-size:1.35rem;font-weight:700;color:#F4F4F5;letter-spacing:-0.025em;line-height:1.2;">LuxAdapt Studio</div>
<div style="font-size:0.80rem;color:#9CA3AF;margin-top:3px;">Uncertainty-Guided Adaptive Diffusion for Low-Light Restoration</div>
</div>
</div>
<div>
<span class="mono-val" style="font-size:0.72rem;font-weight:500;background:#13151D;border:1px solid #232632;color:#9CA3AF;padding:6px 12px;border-radius:9999px;letter-spacing:0.03em;">UNet2D v2 EMA &bull; LOL-v2 Real</span>
</div>
</div>"""

st.markdown(HEADER_HTML, unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Sidebar: Inference Controls (Preserved 100% of controls)
# ---------------------------------------------------------------------------
with st.sidebar:
    SIDEBAR_HEADER_HTML = f"""<div style="font-size:0.70rem;font-weight:700;letter-spacing:0.09em;text-transform:uppercase;color:#71717A;margin-bottom:1rem;display:flex;align-items:center;gap:6px;">
{SVG_SETTINGS}
<span>INFERENCE ENGINE</span>
</div>"""
    st.markdown(SIDEBAR_HEADER_HTML, unsafe_allow_html=True)

    mode = st.selectbox(
        "Restoration Mode",
        ["Proposed Adaptive", "Fixed Few-Step (5)", "Fixed Multi-Step (20)"],
    )

    sampler = st.selectbox("Diffusion Sampler", ["DDIM", "DPM-Solver++"])

    tau = st.number_input(
        "Uncertainty Threshold (tau)",
        min_value=0.000001,
        max_value=0.001000,
        value=0.000015,
        step=0.000001,
        format="%.6f",
        disabled=(mode != "Proposed Adaptive"),
        help="Calibrated LOL-v2 Real percentiles: 30th = 0.000014, 50th = 0.000015, 70th = 0.000016.",
    )

    seed = st.number_input(
        "Random Seed",
        min_value=0,
        max_value=9999,
        value=42,
    )

    SIDEBAR_REF_HTML = f"""<div class="sidebar-ref-card">
<div class="sidebar-ref-title">
{SVG_INFO}
<span>Calibrated &tau; Reference</span>
</div>
<div style="font-size:0.72rem;color:#9CA3AF;margin-bottom:7px;">LOL-v2 Real Empirical Percentiles:</div>
<div class="sidebar-ref-row"><span>30th Pct (70% Refine)</span><span class="sidebar-ref-val">0.000014</span></div>
<div class="sidebar-ref-row"><span>50th Pct (Median)</span><span class="sidebar-ref-val">0.000015</span></div>
<div class="sidebar-ref-row"><span>70th Pct (30% Refine)</span><span class="sidebar-ref-val">0.000016</span></div>
</div>"""
    st.markdown(SIDEBAR_REF_HTML, unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Main Tabs Navigation
# ---------------------------------------------------------------------------
tab_demo, tab_bench = st.tabs(["Live Restoration", "LOL-v2 Real Benchmark"])


# ---------------------------------------------------------------------------
# Tab 1: Live Restoration
# ---------------------------------------------------------------------------
with tab_demo:
    uploaded_file = st.file_uploader(
        "Upload a low-light image (PNG, JPG, JPEG)",
        type=["png", "jpg", "jpeg"],
        label_visibility="collapsed",
    )

    if uploaded_file is None:
        EMPTY_STATE_HTML = f"""<div class="empty-state-box">
<div class="empty-state-icon">{SVG_DROPZONE}</div>
<div class="empty-state-heading">Awaiting Low-Light Image Capture</div>
<div class="empty-state-desc">Upload any low-light photograph or test frame above to execute conditional diffusion. The engine measures intermediate step uncertainty U(x1) on the fast path to decide whether to early-stop at 5 steps or trigger 8-step matched-grid refinement.</div>
<div class="empty-pills">
<span class="empty-pill">Fast-Path 5 Steps</span>
<span class="empty-pill">Dynamic Gating via U(x1)</span>
<span class="empty-pill">Matched-Grid Refinement</span>
</div>
</div>"""
        st.markdown(EMPTY_STATE_HTML, unsafe_allow_html=True)

    else:
        input_img = Image.open(uploaded_file).convert("RGB")
        restorer = load_restorer()

        with st.spinner("Executing conditional diffusion pipeline..."):
            result = restorer.restore(
                input_img, mode=mode, sampler=sampler, tau=tau, seed=int(seed)
            )

        if result["refined"]:
            decision_label = "Refined"
            decision_badge_class = "badge-amber"
            card_accent_class = "card-amber"
            decision_sub = "U(x1) > &tau; &bull; Refinement triggered"
        elif mode == "Proposed Adaptive":
            decision_label = "Early Stopped"
            decision_badge_class = "badge-emerald"
            card_accent_class = "card-emerald"
            decision_sub = "U(x1) &le; &tau; &bull; Fast-path verified"
        else:
            decision_label = "Fixed Schedule"
            decision_badge_class = "badge-slate"
            card_accent_class = "card-slate"
            decision_sub = f"{mode}"

        u_text = f"{result['uncertainty']:.6f}" if result["uncertainty"] is not None else "N/A"
        u_sub = f"Threshold &tau; = {tau:.6f}" if result["uncertainty"] is not None else "Measurement bypassed"
        step_sub = "5 Fast + 8 Refine" if result["refined"] else ("5-Step Fast Path" if result["steps"] == 5 else "Fixed Multi-Step")

        # 4 Telemetry Metric Cards
        c1, c2, c3, c4 = st.columns(4)

        with c1:
            CARD_1_HTML = f"""<div class="telemetry-card {card_accent_class}">
<div class="telemetry-header">
<div class="telemetry-label">{SVG_GATE} <span>Decision Gate</span></div>
<span class="status-badge {decision_badge_class}">{decision_label}</span>
</div>
<div>
<div class="telemetry-value">{decision_label}</div>
<div class="telemetry-subtext">{decision_sub}</div>
</div>
</div>"""
            st.markdown(CARD_1_HTML, unsafe_allow_html=True)

        with c2:
            CARD_2_HTML = f"""<div class="telemetry-card card-indigo">
<div class="telemetry-header">
<div class="telemetry-label">{SVG_UNCERTAINTY} <span>Uncertainty U(x1)</span></div>
</div>
<div>
<div class="telemetry-value">{u_text}</div>
<div class="telemetry-subtext">{u_sub}</div>
</div>
</div>"""
            st.markdown(CARD_2_HTML, unsafe_allow_html=True)

        with c3:
            CARD_3_HTML = f"""<div class="telemetry-card card-indigo">
<div class="telemetry-header">
<div class="telemetry-label">{SVG_STEPS} <span>Denoising Steps</span></div>
</div>
<div>
<div class="telemetry-value">{result["steps"]} STEPS</div>
<div class="telemetry-subtext">{step_sub}</div>
</div>
</div>"""
            st.markdown(CARD_3_HTML, unsafe_allow_html=True)

        with c4:
            CARD_4_HTML = f"""<div class="telemetry-card card-indigo">
<div class="telemetry-header">
<div class="telemetry-label">{SVG_LATENCY} <span>Latency</span></div>
<span class="viewport-tag">{result["device"]}</span>
</div>
<div>
<div class="telemetry-value">{result["latency_ms"]:.1f} ms</div>
<div class="telemetry-subtext">Accelerator: {result["device"]}</div>
</div>
</div>"""
            st.markdown(CARD_4_HTML, unsafe_allow_html=True)

        st.markdown("<div style='height: 12px;'></div>", unsafe_allow_html=True)

        # Image Viewport: Two Framed Studio Cards
        col_left, col_right = st.columns(2)

        with col_left:
            LEFT_BOX_HTML = f"""<div class="viewport-box">
<div class="viewport-bar">
<div class="viewport-title">{SVG_IMAGE} <span>Original Low-Light Input</span></div>
<span class="viewport-tag">{input_img.width} &times; {input_img.height}</span>
</div>
</div>"""
            st.markdown(LEFT_BOX_HTML, unsafe_allow_html=True)
            st.image(input_img, use_container_width=True)

        with col_right:
            RIGHT_BOX_HTML = f"""<div class="viewport-box">
<div class="viewport-bar">
<div class="viewport-title">{SVG_ENHANCED} <span>Enhanced Output</span></div>
<span class="viewport-tag">{result['steps']} STEPS &bull; {result['latency_ms']:.0f} ms</span>
</div>
</div>"""
            st.markdown(RIGHT_BOX_HTML, unsafe_allow_html=True)
            st.image(result["image"], use_container_width=True)

            buf = io.BytesIO()
            result["image"].save(buf, format="PNG")
            st.download_button(
                label="Download Enhanced Image (PNG)",
                data=buf.getvalue(),
                file_name="luxadapt_enhanced_output.png",
                mime="image/png",
                use_container_width=True,
            )

        # -------------------------------------------------------------------
        # 3-Way Latency & Output Comparison Section
        # -------------------------------------------------------------------
        COMP_BOX_HTML = f"""<div class="comp-box">
<div style="font-size:0.95rem;font-weight:700;color:#F4F4F5;display:flex;align-items:center;gap:8px;">
{SVG_COMPARE} <span>3-Way Latency &amp; Output Comparison</span>
</div>
<div style="font-size:0.78rem;color:#9CA3AF;margin-top:3px;">
Benchmark Fixed 5-Step, Adaptive Gating, and Fixed 20-Step side-by-side on this specific image.
</div>
</div>"""
        st.markdown(COMP_BOX_HTML, unsafe_allow_html=True)

        if st.button("Run 3-Way Latency & Output Comparison", use_container_width=True):
            modes = [
                "Fixed Few-Step (5)",
                "Proposed Adaptive",
                "Fixed Multi-Step (20)",
            ]
            comp_results = {}

            with st.spinner("Benchmarking all 3 restoration paths on this frame..."):
                for m in modes:
                    comp_results[m] = restorer.restore(
                        input_img, mode=m, sampler=sampler, tau=tau, seed=int(seed)
                    )

            lat_20 = comp_results["Fixed Multi-Step (20)"]["latency_ms"]
            rows = []
            chart_data = []

            color_map = {
                "Fixed Few-Step (5)": "#10B981",
                "Proposed Adaptive": "#6366F1",
                "Fixed Multi-Step (20)": "#4B5563",
            }

            for m in modes:
                r = comp_results[m]
                speedup = ((lat_20 - r["latency_ms"]) / lat_20) * 100.0 if lat_20 > 0 else 0.0
                rows.append({
                    "Restoration Mode": m,
                    "Denoising Steps": r["steps"],
                    "Latency (ms)": round(r["latency_ms"], 1),
                    "Latency Saved vs. 20-Step": f"{speedup:.1f}%",
                })
                chart_data.append({
                    "Mode": m,
                    "Latency (ms)": round(r["latency_ms"], 1),
                    "Color": color_map[m],
                })

            comp_df = pd.DataFrame(rows)
            st.dataframe(comp_df, use_container_width=True, hide_index=True)

            # Modern Dark-Themed Altair Latency Chart
            chart_df = pd.DataFrame(chart_data)
            bar_chart = (
                alt.Chart(chart_df)
                .mark_bar(cornerRadius=6, height=26)
                .encode(
                    y=alt.Y(
                        "Mode:N",
                        sort=None,
                        title=None,
                        axis=alt.Axis(
                            labelColor="#D1D5DB",
                            labelFontSize=12,
                            labelFont="Plus Jakarta Sans",
                        ),
                    ),
                    x=alt.X(
                        "Latency (ms):Q",
                        title="Inference Latency (ms)",
                        axis=alt.Axis(
                            labelColor="#9CA3AF",
                            titleColor="#9CA3AF",
                            gridColor="#232632",
                            labelFont="JetBrains Mono",
                            titleFont="Plus Jakarta Sans",
                        ),
                    ),
                    color=alt.Color("Color:N", scale=None),
                    tooltip=["Mode", "Latency (ms)"],
                )
                .properties(height=160, background="transparent")
                .configure_view(strokeOpacity=0)
            )

            st.altair_chart(bar_chart, use_container_width=True)

            # 3-Column Visual Comparison
            c_few, c_adap, c_multi = st.columns(3)

            with c_few:
                m_name = "Fixed Few-Step (5)"
                COL_FEW_HTML = f"""<div class="viewport-box">
<div class="viewport-bar">
<div class="viewport-title">{SVG_ENHANCED} <span>5-Step Fast Path</span></div>
<span class="viewport-tag">{comp_results[m_name]['latency_ms']:.0f} ms</span>
</div>
</div>"""
                st.markdown(COL_FEW_HTML, unsafe_allow_html=True)
                st.image(comp_results[m_name]["image"], use_container_width=True)

            with c_adap:
                m_name = "Proposed Adaptive"
                COL_ADAP_HTML = f"""<div class="viewport-box">
<div class="viewport-bar">
<div class="viewport-title">{SVG_ENHANCED} <span>Adaptive ({comp_results[m_name]['steps']} Steps)</span></div>
<span class="viewport-tag">{comp_results[m_name]['latency_ms']:.0f} ms</span>
</div>
</div>"""
                st.markdown(COL_ADAP_HTML, unsafe_allow_html=True)
                st.image(comp_results[m_name]["image"], use_container_width=True)

            with c_multi:
                m_name = "Fixed Multi-Step (20)"
                COL_MULTI_HTML = f"""<div class="viewport-box">
<div class="viewport-bar">
<div class="viewport-title">{SVG_ENHANCED} <span>20-Step Multi-Step</span></div>
<span class="viewport-tag">{comp_results[m_name]['latency_ms']:.0f} ms</span>
</div>
</div>"""
                st.markdown(COL_MULTI_HTML, unsafe_allow_html=True)
                st.image(comp_results[m_name]["image"], use_container_width=True)


# ---------------------------------------------------------------------------
# Tab 2: LOL-v2 Real Benchmark (Preserved exact 5-row table)
# ---------------------------------------------------------------------------
with tab_bench:
    BENCH_HEADER_HTML = """<div style="margin-bottom:1.25rem;">
<div style="font-size:1.15rem;font-weight:700;color:#F4F4F5;letter-spacing:-0.02em;">Quantitative Evaluation on LOL-v2 Real</div>
<div style="font-size:0.80rem;color:#9CA3AF;margin-top:3px;">Comprehensive benchmark across 100 paired real-world low-light capture splits.</div>
</div>"""
    st.markdown(BENCH_HEADER_HTML, unsafe_allow_html=True)

    # 3 Executive KPI Highlight Cards
    BENCH_KPIS_HTML = f"""<div class="kpi-container">
<div class="kpi-card kpi-emerald">
<div class="kpi-label">{SVG_KPI_SPEED} <span>Latency Reduction</span></div>
<div class="kpi-number">-55.7%</div>
<div class="kpi-desc">vs. Fixed 20-Step baseline at median calibrated &tau; (0.000015).</div>
</div>
<div class="kpi-card kpi-indigo">
<div class="kpi-label">{SVG_KPI_SSIM} <span>Structural Gain (SSIM)</span></div>
<div class="kpi-number">+0.1052</div>
<div class="kpi-desc">Significant fidelity uplift over the Fixed 5-Step baseline (0.6273 vs. 0.5221).</div>
</div>
<div class="kpi-card kpi-amber">
<div class="kpi-label">{SVG_KPI_LPIPS} <span>Perceptual Gain (LPIPS)</span></div>
<div class="kpi-number">-0.0987</div>
<div class="kpi-desc">Substantial reduction in perceptual error distance (lower is better, 0.3455 vs. 0.4442).</div>
</div>
</div>"""
    st.markdown(BENCH_KPIS_HTML, unsafe_allow_html=True)

    # Exact 5-Row Benchmark Table
    benchmark_df = pd.DataFrame(
        [
            ["Fixed Few-Step (5)", 15.10, 0.5221, 0.4442, 163.6, 5.0, "0.0%"],
            ["Adaptive (tau = 0.000016, 70th)", 15.15, 0.5857, 0.3864, 238.1, 7.4, "30.0%"],
            ["Adaptive (tau = 0.000015, 50th)", 15.22, 0.6273, 0.3455, 288.0, 9.0, "50.0%"],
            ["Adaptive (tau = 0.000014, 30th)", 15.27, 0.6697, 0.3025, 345.7, 10.6, "70.0%"],
            ["Fixed Multi-Step (20)", 17.77, 0.8505, 0.2250, 650.2, 20.0, "0.0%"],
        ],
        columns=[
            "Model",
            "PSNR (dB)",
            "SSIM",
            "LPIPS",
            "Latency (ms)",
            "Avg Steps",
            "Refinement Rate",
        ],
    )

    st.dataframe(benchmark_df, use_container_width=True, hide_index=True)

    FOOTNOTE_HTML = """<div style="font-size:0.78rem;color:#9CA3AF;margin-top:12px;line-height:1.5;padding:12px 16px;background:#12141C;border:1px solid #232632;border-radius:8px;">
<strong style="color:#F4F4F5;">Technical Takeaway:</strong> At &tau; = 0.000015 (empirical median), Proposed Adaptive reduces inference latency by 55.7% compared to Fixed Multi-Step (20) while improving SSIM by +0.1052 and LPIPS by -0.0987 over Fixed Few-Step (5), establishing an optimal Pareto frontier between computation cost and restoration fidelity.
</div>"""
    st.markdown(FOOTNOTE_HTML, unsafe_allow_html=True)
