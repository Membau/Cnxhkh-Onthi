"""Ôn thi CNXHKH (SP1035) — Native Streamlit App with Multi-Profile GitHub Gist Sync."""
from __future__ import annotations

import json
import time
from datetime import datetime
from typing import Any

import streamlit as st

from src.data_loader import load_data
from src.gist_store import (
    is_gist_configured,
    login_or_create_profile,
    reload_profile_from_gist,
)
from src.progress import normalize_progress, strip_auth_metadata, today_key
from src.sync import get_prog, init_session_state, is_logged_in, logout_profile, mark_dirty, sync_now
from src.views.exam import render_exam
from src.views.home import render_home
from src.views.practice import render_practice
from src.views.review import render_review
from src.views.search import render_search
from src.views.theory import render_theory

st.set_page_config(
    page_title="Ôn thi CNXHKH · SP1035",
    page_icon="📚",
    layout="wide",
    initial_sidebar_state="expanded",
)

NAV_ITEMS = ["Tổng quan", "Luyện tập", "Ôn lại", "Thi thử", "Lý thuyết", "Tra cứu"]

CUSTOM_CSS = """
<style>
.cnxh-hero {
    padding: 1.15rem 1.35rem;
    border-radius: 14px;
    border: 1px solid rgba(37, 99, 235, 0.22);
    background: linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(14, 165, 233, 0.04));
    margin-bottom: 1rem;
}
.cnxh-hero-course {
    font-size: 0.82rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #2563EB;
}
.cnxh-hero-title {
    margin: 0.15rem 0 0.25rem 0 !important;
    font-size: 1.75rem !important;
    line-height: 1.25 !important;
}
.cnxh-hero-sub {
    margin: 0 !important;
    opacity: 0.82;
    font-size: 0.94rem;
}
.cnxh-metric {
    padding: 0.85rem 0.95rem;
    border-radius: 12px;
    border: 1px solid rgba(128, 128, 128, 0.22);
    background: var(--secondary-background-color);
    height: 100%;
}
.cnxh-metric-label {
    font-size: 0.78rem;
    opacity: 0.78;
    font-weight: 600;
}
.cnxh-metric-val {
    font-size: 1.45rem;
    font-weight: 800;
    margin-top: 0.15rem;
    line-height: 1.2;
}
.cnxh-metric-sub {
    font-size: 0.76rem;
    opacity: 0.72;
    margin-top: 0.2rem;
}
.cnxh-qmeta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: center;
    margin-bottom: 0.45rem;
}
.cnxh-badge {
    display: inline-block;
    padding: 0.14rem 0.5rem;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 600;
    line-height: 1.35;
}
.cnxh-badge-ch {
    background: rgba(37, 99, 235, 0.14);
    color: #2563EB;
}
.cnxh-badge-lms {
    background: rgba(22, 163, 74, 0.14);
    color: #15803D;
}
.cnxh-badge-exam {
    background: rgba(217, 119, 6, 0.15);
    color: #B45309;
}
.cnxh-badge-vd {
    background: rgba(147, 51, 234, 0.14);
    color: #7E22CE;
}
.cnxh-badge-cdr {
    background: rgba(14, 165, 233, 0.15);
    color: #0369A1;
}
.cnxh-badge-warn {
    background: rgba(220, 38, 38, 0.14);
    color: #B91C1C;
}
.cnxh-badge-soft {
    background: rgba(128, 128, 128, 0.16);
    color: inherit;
    opacity: 0.85;
}
.cnxh-qtext {
    font-size: 1.07rem;
    font-weight: 600;
    line-height: 1.55;
    margin: 0.35rem 0 0.5rem 0;
}
.cnxh-opt {
    padding: 0.65rem 0.85rem;
    border-radius: 10px;
    margin-bottom: 0.45rem;
    border: 1px solid rgba(128, 128, 128, 0.24);
    line-height: 1.45;
}
.cnxh-opt-ok {
    background: rgba(22, 163, 74, 0.14);
    border-color: rgba(22, 163, 74, 0.55);
}
.cnxh-opt-bad {
    background: rgba(220, 38, 38, 0.13);
    border-color: rgba(220, 38, 38, 0.55);
}
.cnxh-opt-dim {
    background: var(--secondary-background-color);
    opacity: 0.86;
}
.cnxh-exp {
    margin-top: 0.7rem;
    padding: 0.85rem 1rem;
    border-radius: 10px;
    line-height: 1.55;
    font-size: 0.94rem;
}
.cnxh-exp-ok {
    background: rgba(22, 163, 74, 0.09);
    border-left: 4px solid #16A34A;
}
.cnxh-exp-bad {
    background: rgba(220, 38, 38, 0.08);
    border-left: 4px solid #DC2626;
}
.cnxh-exp-head {
    font-weight: 700;
    margin-bottom: 0.25rem;
}
.cnxh-exp-ref {
    margin-top: 0.45rem;
    font-size: 0.8rem;
    opacity: 0.78;
}
.cnxh-emph {
    padding: 0.45rem 0.75rem;
    margin: 0.3rem 0;
    border-left: 3px solid #2563EB;
    background: rgba(37, 99, 235, 0.07);
    border-radius: 0 8px 8px 0;
    font-size: 0.93rem;
}
.cnxh-timer {
    padding: 0.48rem 0.75rem;
    border-radius: 10px;
    font-weight: 700;
    text-align: center;
    background: rgba(37, 99, 235, 0.12);
    border: 1px solid rgba(37, 99, 235, 0.35);
    color: #2563EB;
}
.cnxh-timer-low {
    padding: 0.48rem 0.75rem;
    border-radius: 10px;
    font-weight: 700;
    text-align: center;
    background: rgba(220, 38, 38, 0.14);
    border: 1px solid rgba(220, 38, 38, 0.5);
    color: #DC2626;
}
</style>
"""

DARK_MODE_CSS = """
<style>
:root {
    color-scheme: dark;
    --secondary-background-color: #1E293B;
}
html, body, .stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
    background-color: #0F172A !important;
    color: #E2E8F0 !important;
}
[data-testid="stHeader"] {
    background-color: rgba(15, 23, 42, 0.9) !important;
}
[data-testid="stSidebar"], [data-testid="stSidebar"] > div:first-child {
    background-color: #111827 !important;
    color: #E2E8F0 !important;
    border-right: 1px solid rgba(148, 163, 184, 0.18) !important;
}
h1, h2, h3, h4, h5, h6, strong, b, label {
    color: #F8FAFC !important;
}
p, span, li, div[data-testid="stCaptionContainer"], .stCaption {
    color: #E2E8F0;
}
[data-testid="stCaptionContainer"], .stCaption {
    color: #94A3B8 !important;
}
[data-testid="stVerticalBlockBorderWrapper"] {
    background-color: #1E293B !important;
    border-color: rgba(148, 163, 184, 0.25) !important;
    border-radius: 12px;
}
[data-testid="stExpander"] details, [data-testid="stExpander"] > details > summary {
    background-color: #1E293B !important;
    border-color: rgba(148, 163, 184, 0.25) !important;
    color: #F8FAFC !important;
}
[data-testid="stExpander"] details > div {
    background-color: #1E293B !important;
}
button[kind="secondary"], [data-testid="baseButton-secondary"], .stDownloadButton > button {
    background-color: #1E293B !important;
    color: #F1F5F9 !important;
    border: 1px solid rgba(148, 163, 184, 0.35) !important;
}
button[kind="secondary"]:hover, [data-testid="baseButton-secondary"]:hover, .stDownloadButton > button:hover {
    background-color: #334155 !important;
    border-color: #60A5FA !important;
    color: #FFFFFF !important;
}
button[kind="primary"], [data-testid="baseButton-primary"] {
    background-color: #2563EB !important;
    color: #FFFFFF !important;
    border-color: #3B82F6 !important;
}
input, textarea, [data-baseweb="input"] > div, [data-baseweb="select"] > div, [data-baseweb="base-input"] {
    background-color: #1E293B !important;
    color: #F8FAFC !important;
    border-color: rgba(148, 163, 184, 0.35) !important;
}
[data-baseweb="popover"], ul[role="listbox"], li[role="option"] {
    background-color: #1E293B !important;
    color: #F1F5F9 !important;
}
li[role="option"]:hover {
    background-color: #334155 !important;
}
[data-testid="stTable"] table, .stTable table, table {
    background-color: #1E293B !important;
    color: #E2E8F0 !important;
}
[data-testid="stTable"] th, table th {
    background-color: #0F172A !important;
    color: #F8FAFC !important;
    border-color: rgba(148, 163, 184, 0.25) !important;
}
[data-testid="stTable"] td, table td {
    border-color: rgba(148, 163, 184, 0.2) !important;
    color: #E2E8F0 !important;
}
[data-testid="stMetric"] {
    background-color: #1E293B !important;
    border: 1px solid rgba(148, 163, 184, 0.25) !important;
    border-radius: 12px;
    padding: 0.7rem 0.9rem;
}
[data-testid="stMetricValue"], [data-testid="stMetricLabel"] {
    color: #F8FAFC !important;
}
[data-testid="stTabs"] button {
    color: #CBD5E1 !important;
}
[data-testid="stTabs"] button[aria-selected="true"] {
    color: #60A5FA !important;
}
hr {
    border-color: rgba(148, 163, 184, 0.22) !important;
}
.cnxh-hero {
    background: linear-gradient(135deg, rgba(37, 99, 235, 0.22), rgba(14, 165, 233, 0.08)) !important;
    border-color: rgba(96, 165, 250, 0.35) !important;
}
.cnxh-hero-course {
    color: #60A5FA !important;
}
.cnxh-hero-title {
    color: #F8FAFC !important;
}
.cnxh-hero-sub {
    color: #CBD5E1 !important;
}
.cnxh-metric {
    background: #1E293B !important;
    border-color: rgba(148, 163, 184, 0.25) !important;
}
.cnxh-metric-label {
    color: #94A3B8 !important;
}
.cnxh-metric-val {
    color: #F8FAFC !important;
}
.cnxh-metric-sub {
    color: #94A3B8 !important;
}
.cnxh-badge-ch {
    background: rgba(59, 130, 246, 0.22) !important;
    color: #93C5FD !important;
}
.cnxh-badge-lms {
    background: rgba(34, 197, 94, 0.2) !important;
    color: #86EFAC !important;
}
.cnxh-badge-exam {
    background: rgba(245, 158, 11, 0.2) !important;
    color: #FCD34D !important;
}
.cnxh-badge-vd {
    background: rgba(168, 85, 247, 0.22) !important;
    color: #D8B4FE !important;
}
.cnxh-badge-cdr {
    background: rgba(56, 189, 248, 0.2) !important;
    color: #7DD3FC !important;
}
.cnxh-badge-warn {
    background: rgba(248, 113, 113, 0.2) !important;
    color: #FCA5A5 !important;
}
.cnxh-badge-soft {
    background: rgba(148, 163, 184, 0.2) !important;
    color: #CBD5E1 !important;
}
.cnxh-qtext {
    color: #F8FAFC !important;
}
.cnxh-opt-ok {
    background: rgba(34, 197, 94, 0.2) !important;
    border-color: rgba(74, 222, 128, 0.6) !important;
    color: #DCFCE7 !important;
}
.cnxh-opt-bad {
    background: rgba(239, 68, 68, 0.2) !important;
    border-color: rgba(248, 113, 113, 0.6) !important;
    color: #FEE2E2 !important;
}
.cnxh-opt-dim {
    background: #1E293B !important;
    border-color: rgba(148, 163, 184, 0.25) !important;
    color: #CBD5E1 !important;
}
.cnxh-exp-ok {
    background: rgba(34, 197, 94, 0.14) !important;
    border-left-color: #4ADE80 !important;
    color: #E2E8F0 !important;
}
.cnxh-exp-bad {
    background: rgba(239, 68, 68, 0.14) !important;
    border-left-color: #F87171 !important;
    color: #E2E8F0 !important;
}
.cnxh-exp-ref {
    color: #94A3B8 !important;
}
.cnxh-emph {
    background: rgba(59, 130, 246, 0.14) !important;
    border-left-color: #60A5FA !important;
    color: #E2E8F0 !important;
}
.cnxh-timer {
    background: rgba(59, 130, 246, 0.2) !important;
    border-color: rgba(96, 165, 250, 0.5) !important;
    color: #93C5FD !important;
}
.cnxh-timer-low {
    background: rgba(239, 68, 68, 0.22) !important;
    border-color: rgba(248, 113, 113, 0.6) !important;
    color: #FCA5A5 !important;
}
</style>
"""


def _fmt_sync_time(ts: float | None) -> str:
    if not ts:
        return "Chưa đồng bộ lần nào"
    return datetime.fromtimestamp(ts).strftime("%H:%M:%S")


def _render_sidebar(data: dict[str, Any]) -> str:
    prog = get_prog()
    valid_ids: set[str] = data["_valid_ids"]
    wrong_n = len(set(prog.get("wrong", [])) | set(prog.get("bm", [])))

    # Apply programmatic navigation before instantiating st.radio
    pending = st.session_state.get("pending_nav")
    if pending in NAV_ITEMS:
        st.session_state["nav_page"] = pending
        st.session_state["pending_nav"] = None

    with st.sidebar:
        st.markdown("## Ôn thi CNXHKH")
        st.caption(f"{data['meta'].get('course', 'SP1035')} · {len(data.get('qs', []))} câu hỏi")
        st.toggle("🌙 Chế độ tối (Night mode)", key="dark_mode")

        selected = st.radio(
            "Điều hướng",
            options=NAV_ITEMS,
            format_func=lambda item: f"Ôn lại ({wrong_n})" if item == "Ôn lại" and wrong_n else item,
            key="nav_page",
            label_visibility="collapsed",
        )

        st.divider()
        st.markdown("### Hồ sơ & đồng bộ Gist")

        gist_ready = is_gist_configured()
        if is_logged_in():
            p_name = st.session_state.get("profile_name") or st.session_state.get("profile_slug")
            dirty = int(st.session_state.get("dirty_count", 0))
            last_err = st.session_state.get("last_sync_err")
            last_ts = st.session_state.get("last_sync_ts")

            st.success(f"Hồ sơ: **{p_name}**")
            if last_err:
                st.error(f"Lỗi đồng bộ: {last_err}")
            elif dirty == 0:
                st.caption(f"Đã đồng bộ · lần cuối {_fmt_sync_time(last_ts)}")
            else:
                st.caption(f"Chưa lưu {dirty} thay đổi (tự động lưu mỗi 5 câu)")

            c1, c2 = st.columns(2)
            with c1:
                if st.button("Lưu ngay", use_container_width=True, key="sb_save_now"):
                    ok, msg = sync_now()
                    if ok:
                        st.toast(msg)
                    else:
                        st.error(msg)
                    st.rerun()
            with c2:
                if st.button("Tải lại", use_container_width=True, key="sb_reload"):
                    ok, msg, reloaded = reload_profile_from_gist(
                        st.session_state["profile_slug"],
                        st.session_state["pin_hash"],
                        valid_ids,
                    )
                    if ok and reloaded is not None:
                        st.session_state["prog"] = reloaded
                        st.session_state["dirty_count"] = 0
                        st.session_state["last_sync_ts"] = time.time()
                        st.session_state["last_sync_err"] = None
                        st.toast(msg)
                        st.rerun()
                    else:
                        st.error(msg)

            if st.button("Đăng xuất hồ sơ", use_container_width=True, key="sb_logout"):
                logout_profile(reset_progress=False)
                st.toast("Đã chuyển về chế độ khách.")
                st.rerun()
        else:
            st.caption("Đang ở **chế độ khách** (lưu tạm trong phiên).")
            if gist_ready:
                with st.form("gist_login_form", clear_on_submit=False):
                    in_name = st.text_input("Tên hồ sơ", placeholder="vd: membau", key="sb_in_name")
                    in_pin = st.text_input("Mã PIN (4–8 ký tự)", type="password", key="sb_in_pin")
                    submitted = st.form_submit_button("Đăng nhập / Tạo hồ sơ", type="primary", use_container_width=True)
                    if submitted:
                        ok, msg, loaded_prog, _created, slug, pin_hash = login_or_create_profile(
                            in_name, in_pin, valid_ids, current_guest_prog=prog
                        )
                        if ok and loaded_prog is not None:
                            st.session_state["prog"] = loaded_prog
                            st.session_state["profile_slug"] = slug
                            st.session_state["profile_name"] = in_name.strip()
                            st.session_state["pin_hash"] = pin_hash
                            st.session_state["dirty_count"] = 0
                            st.session_state["last_sync_ts"] = time.time()
                            st.session_state["last_sync_err"] = None
                            st.toast(msg)
                            st.rerun()
                        else:
                            st.error(msg)
                st.caption("Hồ sơ mới sẽ giữ lại tiến độ bạn vừa luyện ở chế độ khách.")
            else:
                st.info(
                    "Chưa cấu hình `GITHUB_TOKEN` & `GIST_ID` trong Secrets. "
                    "App vẫn hoạt động đầy đủ ở chế độ khách (xem `DEPLOY_STREAMLIT.md` để bật đồng bộ Gist)."
                )

        # JSON backup & restore (compatible with original static web app)
        with st.expander("Sao lưu / Khôi phục JSON"):
            export_bytes = json.dumps(strip_auth_metadata(prog), ensure_ascii=False, indent=2).encode("utf-8")
            st.download_button(
                "Xuất file tiến độ (.json)",
                data=export_bytes,
                file_name=f"cnxh_tiendo_{today_key()}.json",
                mime="application/json",
                use_container_width=True,
                key="sb_export_json",
            )
            uploaded = st.file_uploader(
                "Nhập file JSON tiến độ",
                type=["json"],
                key="sb_import_json",
            )
            if uploaded is not None:
                file_token = f"{uploaded.name}:{uploaded.size}"
                if st.session_state.get("_last_imported_token") != file_token:
                    try:
                        raw = json.loads(uploaded.getvalue().decode("utf-8"))
                        if not isinstance(raw, dict) or "st" not in raw:
                            st.error("File JSON không đúng định dạng tiến độ CNXHKH.")
                        else:
                            st.session_state["prog"] = normalize_progress(raw, valid_ids)
                            st.session_state["_last_imported_token"] = file_token
                            mark_dirty(step=1, force=True)
                            st.success("Đã khôi phục tiến độ từ file JSON.")
                            st.rerun()
                    except Exception:
                        st.error("Không đọc được file JSON.")

    return selected


def main() -> None:
    st.markdown(CUSTOM_CSS, unsafe_allow_html=True)
    init_session_state()

    try:
        data = load_data()
    except Exception as exc:
        st.error(f"Không tải được dữ liệu từ `data.js`: {exc}")
        st.stop()

    page = _render_sidebar(data)

    if st.session_state.get("dark_mode"):
        st.markdown(DARK_MODE_CSS, unsafe_allow_html=True)

    if page == "Tổng quan":
        render_home(data)
    elif page == "Luyện tập":
        render_practice(data)
    elif page == "Ôn lại":
        render_review(data)
    elif page == "Thi thử":
        render_exam(data)
    elif page == "Lý thuyết":
        render_theory(data)
    elif page == "Tra cứu":
        render_search(data)


if __name__ == "__main__":
    main()
