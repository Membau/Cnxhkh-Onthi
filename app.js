/* =====================================================================
   CNXHKH Study Hub (SP1035) — Application Logic
   Zero-dependency vanilla JS · Offline-first (localStorage + JSON backup)
   ===================================================================== */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = "ABCD";

  const LS = {
    get(k, d) {
      try {
        const v = localStorage.getItem(k);
        return v ? JSON.parse(v) : d;
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch {}
    },
  };

  const shuf = (a) => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };

  const fold = (s) =>
    String(s ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");

  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // Consistent 1.75px stroke Lucide-style inline SVG icons
  const IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    practice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    wrong: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    exam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M10 2h4"/></svg>',
    theory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    tip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    dl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    ul: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"/><rect width="15" height="14" x="1" y="5" rx="2" ry="2"/></svg>',
  };

  // =====================================================================
  // STATE & STORAGE
  // =====================================================================
  const KEY = "cnxh_sp1035_prog_v1";
  const EXK = "cnxh_sp1035_exam_v1";
  const SSK = "cnxh_sp1035_sessions_v1";
  const PRK = "cnxh_sp1035_prac_v1";
  const WRK = "cnxh_sp1035_wrun_v1";
  const THK = "cnxh_sp1035_theme_v1";

  let D = null;
  let SECS = [];
  let CHS = [];
  let BY = {};

  function emptyProg() {
    return { upd: 0, st: {}, wrong: [], mast: [], bm: [], hist: [], daily: { day: todayKey(), n: 0 } };
  }

  let P = LS.get(KEY, null) || emptyProg();
  if (!P.daily) P.daily = { day: todayKey(), n: 0 };
  let WR = new Set(P.wrong || []);
  let MA = new Set(P.mast || []);
  let BM = new Set(P.bm || []);

  // Theme setup
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    LS.set(THK, t);
  }
  const savedTheme = LS.get(THK, null);
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  }
  $("#themeBtn").onclick = () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  };

  let toastT = null;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove("on"), 2400);
  }

  function save() {
    P.wrong = [...WR];
    P.mast = [...MA];
    P.bm = [...BM];
    P.upd = Date.now();
    LS.set(KEY, P);
    updBadges();
  }

  function bumpDaily() {
    const tk = todayKey();
    if (!P.daily || P.daily.day !== tk) P.daily = { day: tk, n: 0 };
    P.daily.n++;
  }

  function rec(id, ok) {
    const s = P.st[id] || [0, 0, 0];
    s[0]++;
    if (ok) {
      s[1]++;
      s[2]++;
    } else {
      s[2] = 0;
    }
    P.st[id] = s;
    if (!ok) {
      WR.add(id);
      MA.delete(id);
    } else if (WR.has(id) && s[2] >= 2) {
      WR.delete(id);
    }
    bumpDaily();
    save();
  }

  function ask(title, bodyHtml, yes = "Đồng ý", no = "Hủy") {
    return new Promise((resolve) => {
      const d = $("#dlg");
      $("#dlgT").textContent = title;
      $("#dlgB").innerHTML = bodyHtml;
      $("#dlgY").textContent = yes;
      $("#dlgN").textContent = no;
      $("#dlgN").style.display = no ? "" : "none";
      const done = (v) => {
        d.close();
        $("#dlgY").onclick = $("#dlgN").onclick = null;
        resolve(v);
      };
      $("#dlgY").onclick = () => done(true);
      $("#dlgN").onclick = () => done(false);
      d.oncancel = (e) => {
        e.preventDefault();
        done(false);
      };
      d.showModal();
    });
  }

  // =====================================================================
  // NAV & HELPERS
  // =====================================================================
  const NAV = [
    { id: "home", label: "Tổng quan", bot: true },
    { id: "practice", label: "Luyện tập", bot: true },
    { id: "wrong", label: "Ôn lại", bot: true },
    { id: "exam", label: "Thi thử", bot: true },
    { id: "theory", label: "Lý thuyết", bot: true },
    { id: "search", label: "Tra cứu", bot: false },
  ];

  function buildNav() {
    $("#ntop").innerHTML = NAV.map(
      (n) =>
        `<a class="nav-link" href="#${n.id}" data-r="${n.id}">${IC[n.id]}<span>${n.label}</span>${
          n.id === "wrong" ? '<span class="nav-badge" data-wn style="display:none"></span>' : ""
        }</a>`
    ).join("");
    $("#nbot").innerHTML = NAV.filter((n) => n.bot)
      .map(
        (n) =>
          `<a class="nav-link" href="#${n.id}" data-r="${n.id}">${IC[n.id]}<span>${n.label}</span>${
            n.id === "wrong" ? '<span class="nav-badge" data-wn style="display:none"></span>' : ""
          }</a>`
      )
      .join("");
  }

  function updBadges() {
    const n = WR.size + [...BM].filter((id) => !WR.has(id)).length;
    $$("[data-wn]").forEach((el) => {
      el.textContent = n > 99 ? "99+" : n || "";
      el.style.display = n ? "" : "none";
    });
  }

  const bmBtn = (id) =>
    `<button type="button" class="btn btn-sm btn-bm${BM.has(id) ? " on" : ""}" data-bm="${id}" title="Phím S" aria-pressed="${BM.has(id)}">${
      BM.has(id) ? IC.starFill + " Đã lưu" : IC.star + " Đánh dấu"
    }</button>`;

  function togBM(id) {
    if (BM.has(id)) BM.delete(id);
    else BM.add(id);
    save();
    $$(`[data-bm="${id}"]`).forEach((b) => {
      const on = BM.has(id);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = on ? IC.starFill + " Đã lưu" : IC.star + " Đánh dấu";
    });
  }

  function bindBM(root, onAfter) {
    root.querySelectorAll("[data-bm]").forEach((b) => {
      b.onclick = (e) => {
        e.stopPropagation();
        togBM(b.dataset.bm);
        if (onAfter) onAfter(b.dataset.bm);
      };
    });
  }

  const lvTag = (lv) =>
    lv === 3
      ? '<span class="lv-pill lv-3">4h LT · Trọng tâm</span>'
      : lv === 2
      ? '<span class="lv-pill lv-2">3h LT · Cốt lõi</span>'
      : lv === 1
      ? '<span class="lv-pill lv-1">2h LT · Nền tảng</span>'
      : '<span class="lv-pill lv-1">Thông tin môn</span>';

  function tagHTML(q) {
    const g = q.g || [];
    const out = [];
    if (g.includes("lms")) out.push('<span class="tag tag-lms">BK-LMS 10/10</span>');
    if (g.includes("lms_intro")) out.push('<span class="tag">Giới thiệu môn</span>');
    if (g.includes("hk211_9h")) out.push('<span class="tag tag-exam">HK211 · 9h</span>');
    if (g.includes("hk211_7h")) out.push('<span class="tag tag-exam">HK211 · 7h</span>');
    if (g.includes("de202")) out.push('<span class="tag tag-exam">Đề 202</span>');
    if (g.includes("de02")) out.push('<span class="tag tag-exam">Đề 02</span>');
    if (g.includes("nh150")) out.push('<span class="tag">150 câu</span>');
    if (g.includes("ot215")) out.push('<span class="tag">215 câu cũ</span>');
    if (g.includes("vd")) out.push('<span class="tag tag-hk">Vận dụng</span>');
    if (g.includes("cdr_moi")) out.push('<span class="tag tag-cdr">CĐR mới · Tự soạn GT</span>');
    if (g.includes("sp")) out.push('<span class="tag tag-soft">SP1035 cũ</span>');
    if (g.includes("gt")) out.push('<span class="tag tag-soft" title="Ảnh đề gốc không có đáp án nên đã đối chiếu giáo trình HK203">Đối chiếu GT</span>');
    if (g.includes("mr")) out.push('<span class="tag tag-soft">Mở rộng</span>');
    return out.join("");
  }

  // Variable option count support (2-option True/False or 4-option MCQ!)
  function optOrder(q) {
    const idx = q.o.map((_, i) => i);
    return q.f || q.o.length <= 2 ? idx : shuf(idx);
  }

  function coreQuestions() {
    return D.qs.filter((q) => q.ch >= 1 && q.ch <= 7);
  }

  function expHTML(q, mode = "ok", heading = "", extra = "", compact = false) {
    const cls = mode === "bad" ? "bad" : mode === "neutral" ? "neutral" : "ok";
    const head = heading ? `<div class="exp-head">${heading}</div>` : "";
    const ref = q.r ? `<div class="exp-ref">${IC.theory}<span>${esc(q.r)}</span></div>` : "";
    return `<div class="exp ${cls}${compact ? " exp-compact" : ""}">${head}<div class="exp-body">${esc(q.e || "")}</div>${extra}${ref}</div>`;
  }

  function fmt(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  }

  // =====================================================================
  // SHARED SELECTOR / FILTER ENGINE
  // =====================================================================
  function defSel(includeIntro = false) {
    return {
      secs: new Set(SECS.map((s, i) => (includeIntro || s.ch > 0 ? i : -1)).filter((i) => i >= 0)),
      src: "all",
      st: "all",
      exMr: false,
    };
  }

  function pool(sel) {
    return D.qs.filter((q) => {
      if (!sel.secs.has(q.s)) return false;
      if (sel.exMr && q.g.includes("mr")) return false;
      if (sel.src !== "all" && !q.g.includes(sel.src)) return false;
      const st = P.st[q.id];
      if (sel.st === "new" && st) return false;
      if (sel.st === "wrong" && !WR.has(q.id)) return false;
      if (sel.st === "bm" && !BM.has(q.id)) return false;
      if (sel.st === "rv" && !(WR.has(q.id) || BM.has(q.id))) return false;
      if (sel.st === "nm" && MA.has(q.id)) return false;
      if (sel.st === "weak" && st && st[1] === st[0]) return false;
      return true;
    });
  }

  function selHTML(p, sel) {
    const cnt = (i) => D.qs.filter((q) => q.s === i).length;
    const radio = (name, val, lab) =>
      `<label><input type="radio" name="${p}${name}" value="${val}" ${sel[name] === val ? "checked" : ""}>${lab}</label>`;

    const pres = [
      ["core", "Cả 7 chương (đủ đề)"],
      ["heavy", "Ch.2·3·4·6 (4h LT)"],
      ["ch123", "Ch.1 – 3"],
      ["ch45", "Ch.4 – 5"],
      ["ch67", "Ch.6 – 7"],
      ["all", "Tất cả (+SP1035)"],
      ["none", "Bỏ chọn hết"],
    ];
    const secPart =
      `<p class="muted" style="font-size:13.5px;margin-bottom:10px">Thi theo ngân hàng đề thi, <strong>không giới hạn nội dung ôn tập</strong> — mặc định chọn đủ cả 7 chương.</p>` +
      `<div class="presets">${pres.map((x) => `<button type="button" class="btn btn-sm" data-pre="${x[0]}">${x[1]}</button>`).join("")}</div>` +
      [1, 2, 3, 4, 5, 6, 7, 0]
        .map((chId) => {
          const chObj = CHS.find((c) => c.id === chId);
          const items = SECS.map((s, i) => ({ s, i })).filter((x) => x.s.ch === chId);
          const allChecked = items.every((x) => sel.secs.has(x.i));
          const hrTag = chObj.lt ? ` <small class="muted">(${chObj.lt}h LT${chObj.btl ? " · " + chObj.btl + "h BTL" : ""})</small>` : "";
          return `<div class="chg">
            <label class="ck"><input type="checkbox" data-ch="${chId}" ${allChecked ? "checked" : ""}><span class="ck-title">${esc(chObj.name)}${hrTag}</span></label>
            <div class="cgrid">${items
              .map(
                (x) =>
                  `<label class="ck"><input type="checkbox" data-sec="${x.i}" ${sel.secs.has(x.i) ? "checked" : ""}><span>${lvTag(x.s.lv)} ${esc(x.s.t)} <small>· ${cnt(x.i)} câu</small></span></label>`
              )
              .join("")}</div>
          </div>`;
        })
        .join("");

    return `<div class="box"><h3><span class="step-num">1</span>Chọn nội dung ôn (7 chương)</h3>${secPart}</div>
    <div class="box"><h3><span class="step-num">2</span>Lọc nguồn và trạng thái</h3>
      <div class="fl-grid">
        <div>
          <div class="fl-label">Nguồn câu hỏi</div>
          <div class="seg">
            ${radio("src", "all", "Tất cả")}
            ${radio("src", "de_thi", "Đề thi gốc (HK211, 202)")}
            ${radio("src", "lms", "Quiz BK-LMS (10/10)")}
            ${radio("src", "nh150", "Ngân hàng 150")}
            ${radio("src", "ot215", "215 câu cũ")}
            ${radio("src", "vd", "Vận dụng tình huống")}
            ${radio("src", "sp", "SP1035 cũ")}
            ${radio("src", "cdr_moi", "CĐR mới (tự soạn)")}
          </div>
        </div>
        <div>
          <div class="fl-label">Trạng thái làm bài</div>
          <div class="seg">
            ${radio("st", "all", "Tất cả")}
            ${radio("st", "new", "Chưa làm")}
            ${radio("st", "wrong", "Đang sai")}
            ${radio("st", "bm", "Đã đánh dấu")}
            ${radio("st", "rv", "Sai + Đánh dấu")}
            ${radio("st", "weak", "Chưa chắc")}
            ${radio("st", "nm", "Chưa thuộc")}
          </div>
        </div>
        <label class="ck"><input type="checkbox" data-exmr ${sel.exMr ? "checked" : ""}><span>Ẩn các câu mở rộng từ giáo trình cũ (Lịch sử tư tưởng XHCN, CM XHCN, Thời đại…)</span></label>
      </div>
    </div>`;
  }

  function bindSel(root, p, sel, onch) {
    root.querySelectorAll("[data-pre]").forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.pre;
        const pick = (fn) => new Set(SECS.map((s, i) => (fn(s) ? i : -1)).filter((i) => i >= 0));
        if (k === "core") sel.secs = pick((s) => s.ch >= 1 && s.ch <= 7);
        else if (k === "heavy") sel.secs = pick((s) => s.lv === 3);
        else if (k === "ch123") sel.secs = pick((s) => s.ch >= 1 && s.ch <= 3);
        else if (k === "ch45") sel.secs = pick((s) => s.ch >= 4 && s.ch <= 5);
        else if (k === "ch67") sel.secs = pick((s) => s.ch >= 6 && s.ch <= 7);
        else if (k === "all") sel.secs = pick(() => true);
        else sel.secs = new Set();
        onch(true);
      };
    });
    root.querySelectorAll("[data-sec]").forEach((c) => {
      c.onchange = () => {
        const i = +c.dataset.sec;
        if (c.checked) sel.secs.add(i);
        else sel.secs.delete(i);
        onch(true);
      };
    });
    root.querySelectorAll("[data-ch]").forEach((c) => {
      c.onchange = () => {
        const ch = +c.dataset.ch;
        SECS.forEach((s, i) => {
          if (s.ch === ch) c.checked ? sel.secs.add(i) : sel.secs.delete(i);
        });
        onch(true);
      };
    });
    root.querySelectorAll(`input[name="${p}src"], input[name="${p}st"]`).forEach((r) => {
      r.onchange = () => {
        sel[r.name.slice(p.length)] = r.value;
        onch(false);
      };
    });
    const ex = root.querySelector("[data-exmr]");
    if (ex) {
      ex.onchange = () => {
        sel.exMr = ex.checked;
        onch(false);
      };
    }
  }

  // =====================================================================
  // HOME / DASHBOARD
  // =====================================================================
  function homeView() {
    const qs = coreQuestions();
    const done = qs.filter((q) => P.st[q.id]);
    const right = qs.filter((q) => (P.st[q.id] || [0, 0])[1] > 0);
    const att = Object.values(P.st).reduce((a, s) => a + s[0], 0);
    const cor = Object.values(P.st).reduce((a, s) => a + s[1], 0);
    const pct = qs.length ? Math.round((right.length / qs.length) * 100) : 0;
    const dailyN = P.daily && P.daily.day === todayKey() ? P.daily.n : 0;

    const chStats = [1, 2, 3, 4, 5, 6, 7].map((cid) => {
      const ch = CHS.find((c) => c.id === cid);
      const cq = qs.filter((q) => q.ch === cid);
      const cd = cq.filter((q) => P.st[q.id]);
      let a = 0, c = 0;
      cd.forEach((q) => {
        a += P.st[q.id][0];
        c += P.st[q.id][1];
      });
      return { ch, cid, n: cq.length, d: cd.length, acc: a ? c / a : null };
    });

    const untouched = chStats.filter((x) => x.d < x.n).sort((a, b) => (b.ch.lv || 0) - (a.ch.lv || 0) || a.d / a.n - b.d / b.n);
    const weak = chStats.filter((x) => x.acc !== null && x.d >= 5).sort((a, b) => a.acc - b.acc)[0];
    let tip;
    if (WR.size >= 8) {
      tip = `Đang có <strong>${WR.size} câu sai</strong> chờ xử lý. Nên ôn lại trước khi học phần mới — mỗi câu cần trả lời đúng 2 lần liên tiếp để gỡ.`;
    } else if (weak && weak.acc < 0.7) {
      tip = `Chương yếu nhất hiện tại: <strong>${esc(weak.ch.short)}</strong> (đúng ${Math.round(weak.acc * 100)}%). Xem nhanh lý thuyết chương này rồi luyện lại.`;
    } else if (untouched.length) {
      tip = `Gợi ý tiếp theo: <strong>${esc(untouched[0].ch.name)}</strong> (còn ${untouched[0].n - untouched[0].d} câu chưa làm).`;
    } else {
      tip = `Đã phủ hết ${qs.length} câu trọng tâm 7 chương. Nên làm lại các đề HK211 – 9h, HK211 – 7h và đề tổng hợp 50 câu trong 50 phút.`;
    }

    $("#v-home").innerHTML = `
      <div class="hero-grid">
        <div class="hero-main">
          <div>
            <span class="hero-eyebrow">${IC.exam} SP1035 · ${D.meta.examTimeMin} phút · Không tài liệu</span>
            <h1>Tiến độ ôn tập CNXHKH</h1>
            <p class="hero-meta">${qs.length} câu đủ 7 chương (655 gốc + 24 CĐR mới · +10 thông tin môn) · ${D.exams.length} đề luyện</p>
          </div>
          <div>
            <div class="hero-stat">
              <div>
                <div class="hero-pct">${pct}%</div>
                <div class="hero-sub">${right.length}/${qs.length} câu đã làm đúng ít nhất 1 lần</div>
              </div>
              <div style="text-align:right;font-size:13px;opacity:.92">
                <div class="mono" style="font-size:20px;font-weight:700">${dailyN}/40</div>
                <div>câu hôm nay</div>
              </div>
            </div>
            <div class="hero-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
          </div>
        </div>

        <div class="card hero-side">
          <div class="kpi-grid">
            <div class="kpi"><b>${done.length}</b><span>câu đã làm</span></div>
            <div class="kpi"><b>${att ? Math.round((cor / att) * 100) + "%" : "–"}</b><span>tỉ lệ đúng</span></div>
            <div class="kpi"><b style="color:${WR.size ? "var(--bad)" : "inherit"}">${WR.size}</b><span>câu sai chờ ôn</span></div>
            <div class="kpi"><b>${BM.size}</b><span>đã đánh dấu</span></div>
          </div>
          <div class="quick-actions">
            <button type="button" class="btn btn-primary" data-go="practice">${IC.practice} Luyện tập</button>
            <button type="button" class="btn btn-accent" data-go="exam">${IC.exam} Thi thử 50'</button>
            <button type="button" class="btn" data-go="wrong" ${WR.size ? "" : "disabled"}>${IC.wrong} Ôn sai (${WR.size})</button>
          </div>
          <div class="row">
            <button type="button" class="btn btn-sm" data-go="theory">${IC.theory} Lý thuyết & Đề cương</button>
            <button type="button" class="btn btn-sm" data-go="search">${IC.search} Tra cứu nhanh</button>
          </div>
        </div>
      </div>

      <div class="cdr-note">${IC.theory}<div><strong>Lưu ý từ giảng viên:</strong> ${esc(D.meta.note || "")}</div></div>
      <div class="tip-banner">${IC.tip}<div>${tip}</div></div>

      <div class="section-title-row">
        <h2>Tiến độ theo 7 chương</h2>
        <span class="muted" style="font-size:13px">Thanh xanh dương: độ phủ · Thanh xanh ngọc: tỉ lệ đúng</span>
      </div>
      <div class="ch-grid">
        ${chStats
          .map(
            (r) => {
              const sv = getSavedPracticeSummary("ch:" + r.cid);
              const svBtn = sv
                ? sv.done
                  ? `Xem lại Ch.${r.cid} (${sv.answered}/${sv.n})`
                  : `Tiếp tục Ch.${r.cid} (${sv.i + 1}/${sv.n})`
                : `Luyện chương ${r.cid}`;
              const svLine = sv
                ? `<div class="ch-saved">${sv.done ? "Đã hoàn thành lượt" : "Đang dở câu " + (sv.i + 1) + "/" + sv.n} · đã làm ${sv.answered}/${sv.n} (đúng ${sv.ok})</div>`
                : "";
              return `<div class="ch-card">
            <div class="ch-card-top">
              <div>
                <div class="row" style="gap:6px">
                  <span class="ch-num">Chương ${r.cid}</span>
                  ${lvTag(r.ch.lv)}
                </div>
                <h3>${esc(r.ch.name.replace(/^Chương \d+\.\s*/, ""))}</h3>
              </div>
              <span class="mono" style="font-weight:700;font-size:15px">${r.n ? Math.round((r.d / r.n) * 100) : 0}%</span>
            </div>
            <div class="ch-stats">
              <span>${r.d}/${r.n} câu đã làm</span>
              <span>${r.acc !== null ? "Đúng " + Math.round(r.acc * 100) + "%" : r.ch.lt + "h LT · " + r.ch.th + "h tự học"}</span>
            </div>
            <div class="ch-bars">
              <div class="bar"><i style="width:${r.n ? (r.d / r.n) * 100 : 0}%"></i></div>
              <div class="bar"><i class="ok" style="width:${(r.acc || 0) * 100}%"></i></div>
            </div>
            ${svLine}
            <div class="row" style="margin-top:2px">
              <button type="button" class="btn btn-sm btn-primary" data-ch-prac="${r.cid}">${svBtn}</button>
              <button type="button" class="btn btn-sm" data-ch-th="${r.cid}">Lý thuyết</button>
            </div>
          </div>`;
            }
          )
          .join("")}
      </div>

      <div class="two-col-home">
        <div class="card">
          <h2 style="font-size:18px;margin-bottom:10px">Lịch sử thi thử gần đây</h2>
          <div class="hist-list">
            ${
              P.hist.length
                ? P.hist
                    .slice()
                    .reverse()
                    .slice(0, 8)
                    .map(
                      (h) => `<div class="hist-row">
                        <div>
                          <div style="font-weight:600">${esc(h.m || "Đề tự tạo")}</div>
                          <div class="muted" style="font-size:12.5px">${esc(new Date(h.t).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }))} · ${h.n} câu</div>
                        </div>
                        <div class="hist-score" style="color:${h.c / h.n >= 0.8 ? "var(--ok)" : h.c / h.n >= 0.5 ? "var(--accent)" : "var(--bad)"}">${((h.c / h.n) * 10).toFixed(2)} đ <span class="muted" style="font-weight:500">(${h.c}/${h.n})</span></div>
                      </div>`
                    )
                    .join("")
                : '<p class="muted" style="font-size:14px">Chưa có bài thi thử nào. Bấm "Thi thử 50\'" để làm đề gốc HK211 hoặc đề tổng hợp.</p>'
            }
          </div>
        </div>

        <div class="card">
          <h2 style="font-size:18px;margin-bottom:12px">Dữ liệu & thông tin học phần</h2>
          <div class="info-list">
            <div class="info-item"><span class="muted">Hình thức thi</span><strong>Trắc nghiệm · không tài liệu</strong></div>
            <div class="info-item"><span class="muted">Thời gian thi</span><strong>50 phút</strong></div>
            <div class="info-item"><span class="muted">Tỉ trọng điểm</span><strong>20% BT · 30% BTL · 50% CK</strong></div>
            <div class="info-item"><span class="muted">Sao lưu máy</span><span>${MA.size} câu đã thuộc</span></div>
          </div>
          <div class="row" style="margin-top:14px">
            <button type="button" class="btn btn-sm" id="expBtn">${IC.dl} Xuất JSON</button>
            <button type="button" class="btn btn-sm" id="impBtn">${IC.ul} Nhập JSON</button>
            <button type="button" class="btn btn-sm btn-danger" id="rstBtn">Đặt lại</button>
          </div>
          <div class="row" style="margin-top:10px">
            <a class="btn btn-sm" href="${esc(D.meta.youtubeUrl)}" target="_blank" rel="noopener noreferrer">${IC.video} Playlist video bài giảng</a>
          </div>
        </div>
      </div>

      <p class="footer-credit">Tổng hợp đầy đủ 7 chương từ thư mục CNXH (giáo trình HK203, đề cương tự luận HK202, đề HK211 ca 7h & 9h, đề 202, quiz BK-LMS, 150 câu, 215 câu cũ, SP1035, 40 câu vận dụng), bảng CĐR trọng tâm mới nhất và 24 câu tự soạn bổ sung CĐR mới. Dữ liệu lưu trực tiếp trên trình duyệt của Hai.</p>
    `;

    bindGo($("#v-home"));
    $$("[data-ch-prac]").forEach((b) => {
      b.onclick = () => {
        const cid = +b.dataset.chPrac;
        const list = D.qs.filter((q) => q.ch === cid);
        openPracticeScope("ch:" + cid, "Chương " + cid, list, "seq");
      };
    });
    $$("[data-ch-th]").forEach((b) => {
      b.onclick = () => {
        TS.tab = "sum";
        TS.openCh = +b.dataset.chTh;
        location.hash = "theory";
      };
    });
    $("#expBtn").onclick = exportProgress;
    $("#impBtn").onclick = () => $("#importFile").click();
    $("#rstBtn").onclick = async () => {
      if (await ask("Đặt lại toàn bộ tiến độ?", "Xóa toàn bộ lịch sử làm bài, câu sai, đánh dấu và lịch sử thi thử trên trình duyệt này.", "Đặt lại", "Hủy")) {
        P = emptyProg();
        WR = new Set();
        MA = new Set();
        BM = new Set();
        LS.del(EXK);
        LS.del(SSK);
        LS.del(PRK);
        LS.del(WRK);
        SESS = { lastPrac: null, map: {} };
        PS.run = null;
        WS.run = null;
        PS.paused = false;
        WS.paused = false;
        save();
        toast("Đã đặt lại tiến độ");
        homeView();
      }
    };
  }

  function exportProgress() {
    save();
    const blob = new Blob([JSON.stringify(P, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cnxh_tiendo_${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Đã xuất file tiến độ JSON");
  }

  $("#importFile").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result));
        if (!obj || typeof obj !== "object" || !obj.st) throw new Error("bad");
        P = { ...emptyProg(), ...obj };
        WR = new Set((P.wrong || []).filter((id) => BY[id]));
        MA = new Set((P.mast || []).filter((id) => BY[id]));
        BM = new Set((P.bm || []).filter((id) => BY[id]));
        save();
        toast("Đã khôi phục tiến độ thành công");
        route();
      } catch {
        toast("File JSON không hợp lệ");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  };

  // =====================================================================
  // PRACTICE & REVIEW QUESTION ENGINE (per-chapter/section saved sessions)
  // =====================================================================
  let SESS = { lastPrac: null, map: {} };
  let PS = { sel: null, order: "rand", n: "all", run: null, paused: false };
  let WS = { tab: "wrong", run: null, paused: false };

  function normalizeRunObj(r, fallbackKind, fallbackKey, fallbackLabel) {
    if (!r || !Array.isArray(r.ids) || !r.ids.length) return null;
    if (!Array.isArray(r.ords) || !Array.isArray(r.ans) || r.ords.length !== r.ids.length || r.ans.length !== r.ids.length) return null;
    if (!r.ids.every((id) => BY[id])) return null;
    return {
      kind: r.kind || fallbackKind,
      key: r.key || fallbackKey,
      label: r.label || fallbackLabel,
      tab: r.tab || "wrong",
      ids: r.ids,
      ords: r.ords,
      ans: r.ans,
      i: Math.max(0, Math.min(r.ids.length - 1, Number(r.i) || 0)),
      done: !!r.done,
      upd: Number(r.upd) || Date.now(),
    };
  }

  function loadAllSessions() {
    const raw = LS.get(SSK, null);
    const map = {};
    let lastPrac = null;
    if (raw && raw.map && typeof raw.map === "object") {
      Object.keys(raw.map).forEach((k) => {
        const kind = k.startsWith("w:") ? "wrong" : "practice";
        const ok = normalizeRunObj(raw.map[k], kind, k, k);
        if (ok) map[k] = ok;
      });
      if (raw.lastPrac && map[raw.lastPrac]) lastPrac = raw.lastPrac;
    } else {
      // One-time migration from legacy single-slot PRK / WRK
      const oldP = normalizeRunObj(LS.get(PRK, null), "practice", "custom", "Lượt luyện cũ");
      if (oldP) {
        map["custom"] = oldP;
        lastPrac = "custom";
      }
      const oldW = normalizeRunObj(LS.get(WRK, null), "wrong", "w:wrong", "Ôn câu sai");
      if (oldW) {
        const wk = "w:" + (oldW.tab === "bm" ? "bm" : "wrong");
        oldW.key = wk;
        oldW.label = oldW.tab === "bm" ? "Ôn tự đánh dấu" : "Ôn câu sai";
        map[wk] = oldW;
      }
    }
    SESS = { lastPrac, map };
    // Keep saved ch:/sec: sessions aligned with updated data.js without losing answers or order
    let synced = false;
    Object.keys(map).forEach((k) => {
      const mCh = k.match(/^ch:(\d+)$/);
      const mSec = k.match(/^sec:(\d+\.\d+)$/);
      let list = null;
      if (mCh) list = D.qs.filter((q) => q.ch === Number(mCh[1]));
      else if (mSec) {
        const si = D.secs.findIndex((s) => s.k === mSec[1]);
        if (si >= 0) list = D.qs.filter((q) => q.s === si);
      }
      if (list && syncScopeRun(map[k], list, "seq")) synced = true;
    });
    if ((!raw && Object.keys(map).length) || synced) saveAllSessions();
  }

  function syncScopeRun(run, list, orderMode = "seq") {
    if (!run || !Array.isArray(list) || !list.length) return false;
    const valid = new Map(list.map((q) => [q.id, q]));
    const curId = run.ids[run.i];
    const ids = [], ords = [], ans = [];
    const seen = new Set();
    for (let j = 0; j < run.ids.length; j++) {
      const id = run.ids[j];
      if (!valid.has(id) || seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
      ords.push(run.ords[j]);
      ans.push(run.ans[j]);
    }
    const added = list.filter((q) => !seen.has(q.id));
    if (orderMode === "seq") added.sort((a, b) => a.s - b.s);
    for (const q of added) {
      ids.push(q.id);
      ords.push(optOrder(q));
      ans.push(null);
    }
    if (ids.length === run.ids.length && ids.every((id, j) => id === run.ids[j])) return false;
    const newI = curId ? ids.indexOf(curId) : -1;
    run.ids = ids;
    run.ords = ords;
    run.ans = ans;
    run.i = newI >= 0 ? newI : Math.min(run.i, Math.max(0, ids.length - 1));
    run.done = ans.every((a) => a !== null);
    return true;
  }

  function saveAllSessions() {
    LS.set(SSK, SESS);
  }

  function getSession(key) {
    const r = SESS.map[key];
    return r ? normalizeRunObj(r, r.kind, key, r.label) : null;
  }

  function saveRun(run) {
    if (!run || !run.key) return;
    run.upd = Date.now();
    SESS.map[run.key] = {
      kind: run.kind,
      key: run.key,
      label: run.label,
      tab: run.tab || "wrong",
      ids: run.ids,
      ords: run.ords,
      ans: run.ans,
      i: run.i,
      done: !!run.done,
      upd: run.upd,
    };
    if (run.kind === "practice") SESS.lastPrac = run.key;
    saveAllSessions();
  }

  function clearSession(key) {
    delete SESS.map[key];
    if (SESS.lastPrac === key) {
      const rem = Object.values(SESS.map).filter((x) => x.kind === "practice");
      rem.sort((a, b) => (b.upd || 0) - (a.upd || 0));
      SESS.lastPrac = rem.length ? rem[0].key : null;
    }
    if (PS.run && PS.run.key === key) {
      PS.run = null;
      PS.paused = false;
    }
    if (WS.run && WS.run.key === key) {
      WS.run = null;
      WS.paused = false;
    }
    saveAllSessions();
  }

  function runCounts(run) {
    const n = run.ids.length;
    let answered = 0, ok = 0;
    for (let j = 0; j < n; j++) {
      const a = run.ans[j];
      if (a !== null && a !== undefined) {
        answered++;
        const q = BY[run.ids[j]];
        if (q && run.ords[j][a] === q.a) ok++;
      }
    }
    return { n, answered, ok, wrong: answered - ok };
  }

  function getSavedPracticeSummary(key) {
    const r = getSession(key);
    if (!r) return null;
    const c = runCounts(r);
    if (!c.answered && r.i === 0 && !r.done) return null;
    return { ...c, i: r.i, done: r.done, key, label: r.label };
  }

  function detectPracticeScope(sel) {
    if (sel.src === "all" && sel.st === "all" && !sel.exMr && PS.n === "all") {
      if (sel.secs.size === 1) {
        const si = [...sel.secs][0];
        return { key: "sec:" + SECS[si].k, label: "Mục " + SECS[si].k };
      }
      for (let cid = 1; cid <= 7; cid++) {
        const chSecs = SECS.map((s, i) => (s.ch === cid ? i : -1)).filter((i) => i >= 0);
        if (sel.secs.size === chSecs.length && chSecs.every((i) => sel.secs.has(i))) {
          return { key: "ch:" + cid, label: "Chương " + cid };
        }
      }
    }
    return { key: "custom", label: "Lượt tự chọn" };
  }

  function makeNewRun(kind, key, label, list, orderMode = "rand", tab = "wrong") {
    const l = orderMode === "seq" ? list.slice().sort((a, b) => a.s - b.s) : shuf(list);
    return {
      kind,
      key,
      label,
      tab,
      ids: l.map((q) => q.id),
      ords: l.map((q) => optOrder(q)),
      ans: l.map(() => null),
      i: 0,
      done: false,
      upd: Date.now(),
    };
  }

  function openPracticeScope(key, label, list, orderMode = "seq") {
    if (!list.length) return;
    const existing = getSession(key);
    let run;
    if (existing) {
      // Keep ALL saved answers, shuffled order, and exact question index!
      run = existing;
      if (run.done) run.done = false;
      const c = runCounts(run);
      if (c.answered > 0 || run.i > 0) {
        toast(`Tiếp tục ${label} · câu ${run.i + 1}/${c.n}`);
      }
    } else {
      run = makeNewRun("practice", key, label, list, orderMode);
    }
    PS.run = run;
    PS.paused = false;
    saveRun(run);
    if (location.hash !== "#practice") location.hash = "practice";
    else {
      drawQ(run);
      window.scrollTo({ top: 0 });
    }
  }

  function savedSessionsListHTML() {
    const list = Object.values(SESS.map)
      .filter((r) => r.kind === "practice")
      .sort((a, b) => (b.upd || 0) - (a.upd || 0));
    if (!list.length) return "";
    return `<div class="saved-box">
      <div class="saved-box-head">
        <strong>Các lượt luyện đang lưu trên máy (${list.length})</strong>
        <span class="muted" style="font-size:12.5px">Tắt máy mở lại vẫn giữ nguyên câu & đáp án</span>
      </div>
      <div class="saved-list">
        ${list
          .map((r) => {
            const c = runCounts(r);
            return `<div class="saved-row">
              <div>
                <strong>${esc(r.label)}</strong>
                <span class="muted" style="font-size:13px"> · ${r.done ? "Đã tổng kết" : `Câu ${r.i + 1}/${c.n}`} · Đã làm ${c.answered}/${c.n} (đúng ${c.ok}, sai ${c.wrong})</span>
              </div>
              <div class="row" style="gap:6px">
                <button type="button" class="btn btn-sm btn-primary" data-sgo="${esc(r.key)}">${r.done ? "Xem lại" : "Tiếp tục"}</button>
                <button type="button" class="btn btn-sm btn-danger" data-sdel="${esc(r.key)}">Xóa</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </div>`;
  }

  function resumeBannerHTML(run, prefix) {
    const c = runCounts(run);
    const label = run.kind === "practice" ? run.label : `lượt ôn dở (${run.tab === "bm" ? "Tự đánh dấu" : "Câu sai"})`;
    return `<div class="resume-banner">
      <div>
        <strong>Đang có ${esc(label)}: Câu ${run.i + 1}/${c.n}</strong>
        <div class="muted" style="font-size:13.5px;margin-top:2px">Đã làm ${c.answered}/${c.n} câu · Đúng ${c.ok} · Sai ${c.wrong}</div>
      </div>
      <div class="row" style="gap:8px">
        <button type="button" class="btn btn-sm btn-primary" id="${prefix}ResGo">Tiếp tục</button>
        <button type="button" class="btn btn-sm btn-danger" id="${prefix}ResDrop">Bỏ lượt dở</button>
      </div>
    </div>`;
  }

  function practiceSetup() {
    const v = $("#v-practice");
    const draw = (re) => {
      if (re) {
        const savedList = savedSessionsListHTML();
        v.innerHTML = `<div class="page-head"><div><h1>Luyện tập</h1><p>Tự lưu riêng từng chương & từng mục · tắt máy mở lại vẫn đúng câu đang làm</p></div></div>
        ${savedList}
        <div class="setup-grid">
          ${selHTML("p", PS.sel)}
          <div class="box"><h3><span class="step-num">3</span>Thiết lập lượt luyện</h3>
            <div class="fl-grid">
              <div>
                <div class="fl-label">Thứ tự câu</div>
                <div class="seg">
                  <label><input type="radio" name="pord" value="rand" ${PS.order === "rand" ? "checked" : ""}>Ngẫu nhiên</label>
                  <label><input type="radio" name="pord" value="seq" ${PS.order === "seq" ? "checked" : ""}>Theo thứ tự chương / mục</label>
                </div>
              </div>
              <div>
                <div class="fl-label">Số câu mỗi lượt</div>
                <select id="pn">${["10", "20", "30", "50", "all"]
                  .map((x) => `<option value="${x}" ${PS.n === x ? "selected" : ""}>${x === "all" ? "Tất cả câu phù hợp" : x + " câu"}</option>`)
                  .join("")}</select>
              </div>
            </div>
          </div>
          <div class="sticky-bar">
            <span class="sticky-count" id="pc">0</span>
            <span class="muted" style="font-size:14px">câu phù hợp</span>
            <span class="warn-text" id="pw"></span>
            <div class="row" style="margin-left:auto">
              <button type="button" class="btn btn-primary" id="pgo">Bắt đầu luyện</button>
            </div>
          </div>
        </div>`;
        v.querySelectorAll("[data-sgo]").forEach((b) => {
          b.onclick = () => {
            const run = getSession(b.dataset.sgo);
            if (!run) return;
            run.done = false;
            PS.run = run;
            PS.paused = false;
            saveRun(run);
            drawQ(run);
            window.scrollTo({ top: 0 });
          };
        });
        v.querySelectorAll("[data-sdel]").forEach((b) => {
          b.onclick = () => {
            clearSession(b.dataset.sdel);
            practiceSetup();
            toast("Đã xóa lượt luyện đã lưu");
          };
        });
        bindSel(v, "p", PS.sel, draw);
        v.querySelectorAll("input[name=pord]").forEach((r) => (r.onchange = () => (PS.order = r.value)));
        $("#pn").onchange = (e) => (PS.n = e.target.value);
        $("#pgo").onclick = () => {
          const list = pool(PS.sel);
          if (!list.length) return;
          const scope = detectPracticeScope(PS.sel);
          if (scope.key !== "custom" && getSession(scope.key)) {
            openPracticeScope(scope.key, scope.label, list, PS.order);
          } else {
            const sliced = PS.n !== "all" ? (PS.order === "seq" ? list.slice().sort((a, b) => a.s - b.s) : shuf(list)).slice(0, +PS.n) : list;
            startRun("practice", sliced, scope.key, scope.label);
          }
        };
      }
      const list = pool(PS.sel);
      const n = list.length;
      const empty = !PS.sel.secs.size;
      const scope = detectPracticeScope(PS.sel);
      const sv = scope.key !== "custom" ? getSavedPracticeSummary(scope.key) : null;
      $("#pc").textContent = n;
      $("#pw").textContent = empty ? "Chọn ít nhất 1 mục." : !n ? "Không có câu khớp bộ lọc." : "";
      $("#pgo").disabled = !n;
      $("#pgo").textContent = sv ? (sv.done ? `Xem lại ${scope.label}` : `Tiếp tục ${scope.label} (${sv.i + 1}/${sv.n})`) : "Bắt đầu luyện";
    };
    draw(true);
  }

  function startRun(kind, list, key = null, label = null) {
    if (!list.length) return;
    const isP = kind === "practice";
    const rk = key || (isP ? "custom" : "w:" + WS.tab);
    const rl = label || (isP ? "Lượt tự chọn" : WS.tab === "bm" ? "Ôn tự đánh dấu" : "Ôn câu sai");
    const orderMode = isP ? PS.order : "rand";
    const run = makeNewRun(kind, rk, rl, list, orderMode, WS.tab);
    if (isP) {
      PS.run = run;
      PS.paused = false;
    } else {
      WS.run = run;
      WS.paused = false;
    }
    saveRun(run);
    drawQ(run);
    window.scrollTo({ top: 0 });
  }

  function drawQ(run) {
    const v = run.kind === "practice" ? $("#v-practice") : $("#v-wrong");
    const c = runCounts(run);
    if (run.done) {
      v.innerHTML = `<div class="card done-card">
        <div class="big-num">${c.ok}/${c.n}</div>
        <h2 style="margin-top:8px">Tổng kết · ${esc(run.label || (run.kind === "practice" ? "Luyện tập" : "Ôn lại"))}</h2>
        <p>Đã làm ${c.answered}/${c.n} câu · Đúng ${c.ok} · Sai ${c.wrong}${c.answered < c.n ? " · Chưa làm " + (c.n - c.answered) : ""}. Các câu sai đã tự động vào mục Ôn lại (đúng 2 lần liên tiếp sẽ được gỡ).</p>
        <div class="row" style="justify-content:center">
          <button type="button" class="btn" id="qreview">← Xem lại các câu</button>
          <button type="button" class="btn btn-primary" id="again">Làm lại từ câu 1</button>
          ${WR.size ? `<button type="button" class="btn btn-accent" id="towr">Làm lại câu sai (${WR.size})</button>` : ""}
        </div>
      </div>`;
      $("#qreview").onclick = () => {
        run.done = false;
        saveRun(run);
        drawQ(run);
      };
      $("#again").onclick = () => {
        const list = run.ids.map((id) => BY[id]).filter(Boolean);
        startRun(run.kind, list, run.key, run.label);
      };
      const tw = $("#towr");
      if (tw) {
        tw.onclick = () => {
          WS.tab = "wrong";
          location.hash = "wrong";
          startRun("wrong", D.qs.filter((q) => WR.has(q.id)), "w:wrong", "Ôn câu sai");
        };
      }
      return;
    }

    const q = BY[run.ids[run.i]];
    const ord = run.ords[run.i];
    const picked = run.ans[run.i];
    const isAnswered = picked !== null && picked !== undefined;
    const isOk = isAnswered && ord[picked] === q.a;
    const ck = ord.indexOf(q.a);
    const s = SECS[q.s];
    const st = P.st[q.id];
    const isLast = run.i === c.n - 1;

    let expBlock = "";
    if (isAnswered) {
      let extra = "";
      if (run.kind === "wrong" && run.tab !== "bm" && isOk && !WR.has(q.id)) {
        extra = `<p style="margin-top:6px;font-weight:600;color:var(--ok)">Đã gỡ câu này khỏi danh sách Câu sai.</p>`;
      }
      expBlock = expHTML(
        q,
        isOk ? "ok" : "bad",
        isOk ? "Chính xác — Giải thích theo giáo trình" : "Chưa đúng — đáp án đúng là " + L[ck],
        extra
      );
    }

    const navBtns = run.ids
      .map((id, j) => {
        const a = run.ans[j];
        const cls = [];
        if (a !== null && a !== undefined) {
          const jq = BY[id];
          cls.push(jq && run.ords[j][a] === jq.a ? "ok" : "no");
        }
        if (j === run.i) cls.push("cur");
        if (BM.has(id)) cls.push("bm");
        return `<button type="button" class="${cls.join(" ")}" data-qj="${j}" aria-label="Câu ${j + 1}">${j + 1}</button>`;
      })
      .join("");

    v.innerHTML = `<div class="qhead">
        <div class="row" style="gap:8px">
          <button type="button" class="btn btn-sm" id="qback">← ${run.kind === "practice" ? "Chọn lại nội dung" : "Danh sách ôn lại"}</button>
          <span class="tag tag-exam">${esc(run.label || "")}</span>
        </div>
        <div class="row" style="gap:8px">
          <span class="mono muted" id="qstat" style="font-size:13.5px">Câu ${run.i + 1}/${c.n} · Đã làm ${c.answered} · Đúng ${c.ok}</span>
          <button type="button" class="btn btn-sm" id="qreset" title="Xóa đáp án lượt này để làm lại từ câu 1">Làm lại</button>
          <button type="button" class="btn btn-sm" id="qsum">Tổng kết</button>
        </div>
      </div>
      <div class="prog"><i id="qprog" style="width:${(c.answered / c.n) * 100}%"></i></div>
      <div class="ex-grid">
        <div class="qcard">
          <div class="qmeta">
            ${lvTag(s.lv)}
            <span>${esc(s.t)}</span>
            ${tagHTML(q)}
            ${st ? `<span>· đã làm ${st[0]} lần (đúng ${st[1]})</span>` : ""}
            ${WR.has(q.id) ? `<span class="tag tag-bad">Đang sai · cần đúng ${Math.max(0, 2 - (st ? st[2] : 0))} lần nữa</span>` : ""}
          </div>
          <p class="stem">${esc(q.q)}</p>
          <div class="opts">${ord
            .map((oi, k) => {
              const oc = ["opt"];
              if (isAnswered) {
                if (oi === q.a) oc.push("ok");
                else if (k === picked) oc.push("no");
              }
              return `<button type="button" class="${oc.join(" ")}" data-k="${k}" ${isAnswered ? "disabled" : ""}><span class="L">${L[k]}</span><span>${esc(q.o[oi])}</span></button>`;
            })
            .join("")}</div>
          <div id="qx">${expBlock}</div>
          <div class="qfoot">
            <div class="row" style="gap:8px">
              ${bmBtn(q.id)}
              <button type="button" class="btn btn-sm" id="qmast">${MA.has(q.id) ? IC.check + " Đã thuộc" : "Đánh dấu thuộc"}</button>
            </div>
            <div class="row" style="gap:8px">
              <button type="button" class="btn" id="qprev" ${run.i === 0 ? "disabled" : ""}>← Câu trước</button>
              <button type="button" class="btn btn-primary" id="qnext">${isLast ? "Xem kết quả →" : "Câu tiếp →"}</button>
            </div>
          </div>
          <p class="kbd-hint">Phím tắt: 1–${ord.length} / A–${L[ord.length - 1]} chọn đáp án · ← / → hoặc Enter chuyển câu · S đánh dấu</p>
        </div>

        <aside class="navg-panel" aria-label="Danh sách câu trong lượt">
          <div class="row" style="justify-content:space-between;margin-bottom:10px">
            <strong style="font-size:14px">Danh sách câu</strong>
            <span class="mono muted" id="qnavc" style="font-size:12.5px">${c.answered}/${c.n}</span>
          </div>
          <div class="navg navg-scroll" id="qnav">${navBtns}</div>
          <div class="navg-legend">
            <span><i class="dot" style="background:var(--ok)"></i>Đúng</span>
            <span><i class="dot" style="background:var(--bad)"></i>Sai</span>
            <span><i class="dot" style="background:var(--surface);border:1px solid var(--line)"></i>Chưa làm</span>
            <span><i class="dot" style="background:var(--accent);border-radius:50%"></i>Lưu</span>
          </div>
        </aside>
      </div>`;

    bindBM(v, (id) => {
      const idx = run.ids.indexOf(id);
      if (idx >= 0) {
        const nb = v.querySelector(`[data-qj="${idx}"]`);
        if (nb) nb.classList.toggle("bm", BM.has(id));
      }
    });
    const navEl = $("#qnav");
    const curBtn = navEl && navEl.querySelector(`[data-qj="${run.i}"]`);
    if (navEl && curBtn) {
      if (run.i < 5) {
        navEl.scrollTop = 0;
      } else {
        const cr = curBtn.getBoundingClientRect();
        const nr = navEl.getBoundingClientRect();
        const target = navEl.scrollTop + (cr.top - nr.top) - nr.height / 2 + cr.height / 2;
        navEl.scrollTop = Math.max(0, target);
      }
    }

    $("#qback").onclick = () => {
      saveRun(run);
      if (run.kind === "practice") {
        PS.paused = true;
        practiceSetup();
      } else {
        WS.paused = true;
        wrongView();
      }
      toast(`Đã lưu ${run.label} tại câu ${run.i + 1}/${c.n}`);
    };
    $("#qreset").onclick = async () => {
      if (await ask(`Làm lại ${run.label} từ câu 1?`, "Các đáp án đã chọn trong lượt này sẽ được xóa để Hai làm lại từ đầu (thống kê tổng toàn bộ lịch sử vẫn giữ nguyên).", "Làm lại", "Giữ nguyên")) {
        const list = run.ids.map((id) => BY[id]).filter(Boolean);
        startRun(run.kind, list, run.key, run.label);
      }
    };
    $("#qsum").onclick = () => {
      run.done = true;
      saveRun(run);
      drawQ(run);
      window.scrollTo({ top: 0 });
    };
    $("#qmast").onclick = () => {
      if (MA.has(q.id)) MA.delete(q.id);
      else MA.add(q.id);
      save();
      $("#qmast").innerHTML = MA.has(q.id) ? IC.check + " Đã thuộc" : "Đánh dấu thuộc";
    };
    v.querySelectorAll(".opt").forEach((b) => {
      b.onclick = () => answerQ(run, +b.dataset.k);
    });
    v.querySelectorAll("[data-qj]").forEach((b) => {
      b.onclick = () => {
        run.i = +b.dataset.qj;
        saveRun(run);
        drawQ(run);
        window.scrollTo({ top: 0 });
      };
    });
    $("#qprev").onclick = () => {
      if (run.i > 0) {
        run.i--;
        saveRun(run);
        drawQ(run);
        window.scrollTo({ top: 0 });
      }
    };
    $("#qnext").onclick = () => {
      if (run.i < c.n - 1) {
        run.i++;
        saveRun(run);
        drawQ(run);
        window.scrollTo({ top: 0 });
      } else {
        run.done = true;
        saveRun(run);
        drawQ(run);
        window.scrollTo({ top: 0 });
      }
    };
  }

  function answerQ(run, k) {
    if (run.ans[run.i] !== null && run.ans[run.i] !== undefined) return;
    const q = BY[run.ids[run.i]];
    const ord = run.ords[run.i];
    run.ans[run.i] = k;
    const ok = ord[k] === q.a;
    rec(q.id, ok);
    saveRun(run);
    const v = run.kind === "practice" ? $("#v-practice") : $("#v-wrong");
    v.querySelectorAll(".opt").forEach((b) => {
      const kk = +b.dataset.k;
      b.disabled = true;
      if (ord[kk] === q.a) b.classList.add("ok");
      else if (kk === k) b.classList.add("no");
    });
    const ck = ord.indexOf(q.a);
    let extra = "";
    if (run.kind === "wrong" && run.tab !== "bm" && ok && !WR.has(q.id)) {
      extra = `<p style="margin-top:6px;font-weight:600;color:var(--ok)">Đã gỡ câu này khỏi danh sách Câu sai.</p>`;
    }
    $("#qx").innerHTML = expHTML(
      q,
      ok ? "ok" : "bad",
      ok ? "Chính xác — Giải thích theo giáo trình" : "Chưa đúng — đáp án đúng là " + L[ck],
      extra
    );
    const c = runCounts(run);
    $("#qstat").textContent = `Câu ${run.i + 1}/${c.n} · Đã làm ${c.answered} · Đúng ${c.ok}`;
    $("#qnavc").textContent = `${c.answered}/${c.n}`;
    $("#qprog").style.width = `${(c.answered / c.n) * 100}%`;
    const nb = v.querySelector(`[data-qj="${run.i}"]`);
    if (nb) nb.classList.add(ok ? "ok" : "no");
    const nxt = $("#qnext");
    nxt.focus({ preventScroll: true });
  }

  // =====================================================================
  // WRONG / BOOKMARKED REVIEW
  // =====================================================================
  function wrongView(autoStart = false) {
    const v = $("#v-wrong");
    if (autoStart) {
      const wl = D.qs.filter((q) => WR.has(q.id));
      if (wl.length) return startRun("wrong", wl);
    }
    if (WS.run && !WS.run.done && !WS.paused) return drawQ(WS.run);
    const isW = WS.tab === "wrong";
    const list = D.qs.filter((q) => (isW ? WR.has(q.id) : BM.has(q.id)));
    const groups = SECS.map((s, i) => ({ s, i, qs: list.filter((q) => q.s === i) })).filter((g) => g.qs.length);
    const resBanner = WS.run && !WS.run.done ? resumeBannerHTML(WS.run, "w") : "";

    v.innerHTML = `<div class="page-head">
        <div>
          <h1>Ôn lại</h1>
          <p>${
            isW
              ? "Câu làm sai tự động lưu vào đây · cần đúng 2 lần liên tiếp mới gỡ"
              : "Câu Hai tự đánh dấu khi luyện tập, thi thử hoặc tra cứu"
          }</p>
        </div>
      </div>
      ${resBanner}
      <div class="tabs">
        <button type="button" class="tab-btn ${isW ? "on" : ""}" data-tab="wrong">Câu sai (${WR.size})</button>
        <button type="button" class="tab-btn ${!isW ? "on" : ""}" data-tab="bm">Tự đánh dấu (${BM.size})</button>
      </div>
      ${
        list.length
          ? `<div class="row" style="margin-bottom:16px">
              <button type="button" class="btn btn-primary" id="wgo">Làm lại tất cả (${list.length})</button>
              <button type="button" class="btn btn-accent" id="wex">${IC.exam} Thi thử nhóm này</button>
              <button type="button" class="btn btn-danger" id="wclr" style="margin-left:auto">${isW ? "Xóa danh sách sai" : "Bỏ tất cả đánh dấu"}</button>
            </div>` +
            groups
              .map(
                (g) => `<details class="acc">
                  <summary>${lvTag(g.s.lv)} <span>${esc(g.s.t)}</span> <span class="muted" style="font-weight:500;font-size:13px">· ${g.qs.length} câu</span></summary>
                  <div class="acc-body">
                    ${g.qs
                      .map(
                        (q) => `<div class="wl-item">
                          <div style="font-weight:600;margin-bottom:4px">${esc(q.q)}</div>
                          <div style="font-size:13.5px;color:var(--ok);font-weight:600;margin-bottom:4px">Đáp án: ${L[q.a]}. ${esc(q.o[q.a])}</div>
                          ${expHTML(q, "neutral", "Giải thích", "", true)}
                          <div class="row" style="gap:6px;margin-top:8px">${bmBtn(q.id)} ${tagHTML(q)}</div>
                        </div>`
                      )
                      .join("")}
                    <div class="row" style="margin-top:12px">
                      <button type="button" class="btn btn-sm btn-primary" data-wsec="${g.i}">Làm lại mục này</button>
                    </div>
                  </div>
                </details>`
              )
              .join("")
          : `<div class="card done-card">
              <div class="big-num">0</div>
              <p>${
                isW
                  ? "Hiện không có câu sai nào. Luyện tập hoặc thi thử để hệ thống tự gom câu sai cần ôn."
                  : "Chưa có câu nào được đánh dấu. Bấm 'Đánh dấu' (hoặc phím S) khi gặp câu khó hoặc dễ nhầm."
              }</p>
              <button type="button" class="btn btn-primary" data-go="practice">Đi luyện tập</button>
            </div>`
      }`;

    const wrg = $("#wResGo");
    if (wrg) {
      wrg.onclick = () => {
        WS.paused = false;
        drawQ(WS.run);
        window.scrollTo({ top: 0 });
      };
    }
    const wrd = $("#wResDrop");
    if (wrd) {
      wrd.onclick = () => {
        if (WS.run) clearSession(WS.run.key);
        wrongView();
        toast("Đã bỏ lượt ôn dở");
      };
    }
    v.querySelectorAll("[data-tab]").forEach((b) => {
      b.onclick = () => {
        WS.tab = b.dataset.tab;
        wrongView();
      };
    });
    bindBM(v, !isW ? () => wrongView() : null);
    bindGo(v);
    if (!list.length) return;
    $("#wgo").onclick = () => {
      const wKey = "w:" + WS.tab;
      const ex = getSession(wKey);
      if (ex && !ex.done && ex.ids.length === list.length && ex.ids.every((id) => list.some((q) => q.id === id))) {
        WS.run = ex;
        WS.paused = false;
        drawQ(ex);
        window.scrollTo({ top: 0 });
      } else {
        startRun("wrong", list, wKey, isW ? "Ôn câu sai" : "Ôn tự đánh dấu");
      }
    };
    $("#wex").onclick = () => {
      ES.sel = defSel(true);
      ES.sel.st = isW ? "wrong" : "bm";
      ES.state = "setup";
      location.hash = "exam";
    };
    $("#wclr").onclick = async () => {
      if (await ask(isW ? "Xóa danh sách câu sai?" : "Bỏ tất cả đánh dấu?", `Gỡ ${list.length} câu khỏi danh sách này. Thống kê lịch sử làm bài vẫn giữ nguyên.`, "Xóa")) {
        if (isW) WR.clear();
        else BM.clear();
        if (WS.run && WS.run.tab === WS.tab) clearSession(WS.run.key);
        save();
        wrongView();
      }
    };
    v.querySelectorAll("[data-wsec]").forEach((b) => {
      b.onclick = () => startRun("wrong", list.filter((q) => q.s === +b.dataset.wsec));
    });
  }

  // =====================================================================
  // MOCK EXAM (SP1035: 50 minutes default + 6 curated exams)
  // =====================================================================
  let ES = { sel: null, n: 40, time: 50, dist: "hours", mix: true, state: "setup", ex: null, tk: null, rf: "all" };

  function alloc(groups, N) {
    const res = groups.map(() => 0);
    let left = Math.min(N, groups.reduce((a, g) => a + g.cap, 0));
    let act = groups.map((_, i) => i).filter((i) => groups[i].cap > 0 && groups[i].w > 0);
    if (!act.length) act = groups.map((_, i) => i).filter((i) => groups[i].cap > 0);
    while (left > 0 && act.length) {
      const W = act.reduce((a, i) => a + (groups[i].w || 1), 0);
      const raw = act.map((i) => ({ i, x: (left * (groups[i].w || 1)) / W }));
      const give = raw.map((r) => ({ i: r.i, f: Math.floor(r.x), rem: r.x - Math.floor(r.x) }));
      let s = give.reduce((a, g) => a + g.f, 0);
      give.sort((a, b) => b.rem - a.rem);
      for (let k = 0; s < left && k < give.length; k++, s++) give[k].f++;
      let used = 0;
      give.forEach((g) => {
        const room = groups[g.i].cap - res[g.i];
        const t = Math.min(room, g.f);
        res[g.i] += t;
        used += t;
      });
      left -= used;
      act = act.filter((i) => res[i] < groups[i].cap);
      if (!used) break;
    }
    return res;
  }

  function buildCustomExam() {
    const pl = pool(ES.sel);
    if (!pl.length) return null;
    const N = Math.min(ES.n, pl.length);
    const secIds = [...new Set(pl.map((q) => q.s))];
    const groups = secIds.map((si) => {
      const qs = pl.filter((q) => q.s === si);
      let w = 1;
      if (ES.dist === "hours") w = CHS.find((c) => c.id === SECS[si].ch).lt || 1;
      else if (ES.dist === "prop") w = qs.length;
      return { si, qs, w, cap: qs.length };
    });
    const counts = alloc(groups, N);
    let chosen = [];
    groups.forEach((g, i) => {
      chosen = chosen.concat(shuf(g.qs).slice(0, counts[i]));
    });
    chosen = ES.mix ? shuf(chosen) : chosen.sort((a, b) => a.s - b.s);
    return {
      qs: chosen.map((q) => ({ id: q.id, ord: optOrder(q) })),
      ans: chosen.map(() => null),
      fl: chosen.map(() => false),
      i: 0,
      start: Date.now(),
      lim: ES.time ? ES.time * 60000 : 0,
      distName: { hours: "Theo giờ học CĐR (4h/3h/2h)", even: "Chia đều mục", prop: "Tỉ lệ kho câu" }[ES.dist],
      exId: null,
    };
  }

  function buildPresetExam(exObj) {
    const qs = exObj.ids.map((id) => BY[id]).filter(Boolean);
    if (!qs.length) return null;
    return {
      qs: qs.map((q) => ({ id: q.id, ord: optOrder(q) })),
      ans: qs.map(() => null),
      fl: qs.map(() => false),
      i: 0,
      start: Date.now(),
      lim: exObj.time * 60000,
      distName: exObj.name,
      exId: exObj.id,
    };
  }

  function bestForExam(exId) {
    const hs = (P.hist || []).filter((h) => h.exId === exId);
    if (!hs.length) return "";
    const best = Math.max(...hs.map((h) => (h.c / h.n) * 10));
    return `Cao nhất: ${best.toFixed(1)}đ`;
  }

  function examView() {
    const v = $("#v-exam");
    clearInterval(ES.tk);
    if (!ES.sel) ES.sel = defSel();
    const saved = LS.get(EXK, null);
    if (ES.state !== "run" && ES.state !== "res" && saved && !saved.doneAt && Array.isArray(saved.qs) && saved.qs.length) {
      ES.ex = saved;
      ES.state = "run";
    }
    if (ES.state === "run" && ES.ex) return drawExam();
    if (ES.state === "res" && ES.ex) return drawRes();

    v.innerHTML = `<div class="page-head">
        <div>
          <h1>Thi thử SP1035</h1>
          <p>Chuẩn thi cuối kì: trắc nghiệm, không tài liệu, 50 phút</p>
        </div>
      </div>
      <h2 style="font-size:18px;margin-bottom:10px">Bộ đề thi gốc & đề luyện có sẵn</h2>
      <div class="exam-presets-grid">
        ${D.exams
          .map(
            (e) => `<div class="exam-tile">
              <div>
                <span class="tag ${e.id === "lms_all" ? "tag-lms" : e.id === "vd_40" ? "tag-hk" : e.id === "cdr_24" ? "tag-cdr" : "tag-exam"}">${esc(e.badge)}</span>
                <h4>${esc(e.name)}</h4>
                <p>${esc(e.desc)}</p>
              </div>
              <div class="exam-tile-foot">
                <span class="mono">${e.ids.length} câu · ${e.time}'</span>
                <span style="font-weight:600;color:var(--ok)">${bestForExam(e.id)}</span>
              </div>
              <button type="button" class="btn btn-sm btn-primary" data-ex="${esc(e.id)}">Làm đề này</button>
            </div>`
          )
          .join("")}
      </div>

      <h2 style="font-size:18px;margin:20px 0 10px">Hoặc tự tạo đề ngẫu nhiên</h2>
      <div class="setup-grid">
        ${selHTML("e", ES.sel)}
        <div class="box"><h3><span class="step-num">3</span>Cấu hình đề thi</h3>
          <div class="fl-grid">
            <div>
              <div class="fl-label">Số lượng câu</div>
              <div class="seg">${[20, 30, 40, 50, 60]
                .map((n) => `<label><input type="radio" name="en" value="${n}" ${ES.n === n ? "checked" : ""}>${n} câu</label>`)
                .join("")}</div>
            </div>
            <div>
              <div class="fl-label">Thời gian làm bài</div>
              <div class="seg">${[[30, "30 phút"], [40, "40 phút"], [50, "50 phút (chuẩn)"], [0, "Không giới hạn"]]
                .map((t) => `<label><input type="radio" name="et" value="${t[0]}" ${ES.time === t[0] ? "checked" : ""}>${t[1]}</label>`)
                .join("")}</div>
            </div>
            <div>
              <div class="fl-label">Cách phân bổ câu</div>
              <div class="seg">
                <label><input type="radio" name="ed" value="hours" ${ES.dist === "hours" ? "checked" : ""}>Theo giờ học CĐR (4h/3h/2h)</label>
                <label><input type="radio" name="ed" value="even" ${ES.dist === "even" ? "checked" : ""}>Chia đều các mục</label>
                <label><input type="radio" name="ed" value="prop" ${ES.dist === "prop" ? "checked" : ""}>Theo tỉ lệ kho câu</label>
              </div>
            </div>
            <label class="ck"><input type="checkbox" id="emix" ${ES.mix ? "checked" : ""}><span>Trộn ngẫu nhiên thứ tự câu giữa các chương (giống đề thật)</span></label>
          </div>
        </div>
        <div class="sticky-bar">
          <span class="sticky-count" id="ec">0</span>
          <span class="muted" style="font-size:14px">câu phù hợp</span>
          <span class="warn-text" id="ew"></span>
          <button type="button" class="btn btn-primary" id="ego" style="margin-left:auto">Tạo đề và bắt đầu</button>
        </div>
      </div>`;

    const upd = (re) => {
      if (re) return examView();
      const pl = pool(ES.sel);
      const n = pl.length;
      const empty = ES.sel.mode === "sec" && !ES.sel.secs.size;
      $("#ec").textContent = n;
      $("#ew").textContent = empty
        ? "Chọn ít nhất 1 mục."
        : !n
        ? "Không có câu khớp bộ lọc."
        : n < ES.n
        ? `Chỉ có ${n} câu → đề sẽ gồm ${n} câu.`
        : "";
      $("#ego").disabled = !n;
    };
    bindSel(v, "e", ES.sel, upd);
    v.querySelectorAll("input[name=en]").forEach((r) => (r.onchange = () => { ES.n = +r.value; upd(false); }));
    v.querySelectorAll("input[name=et]").forEach((r) => (r.onchange = () => { ES.time = +r.value; }));
    v.querySelectorAll("input[name=ed]").forEach((r) => (r.onchange = () => { ES.dist = r.value; }));
    $("#emix").onchange = (e) => (ES.mix = e.target.checked);
    v.querySelectorAll("[data-ex]").forEach((b) => {
      b.onclick = () => {
        const obj = D.exams.find((x) => x.id === b.dataset.ex);
        const ex = buildPresetExam(obj);
        if (!ex) return;
        ES.ex = ex;
        ES.state = "run";
        LS.set(EXK, ex);
        drawExam();
        window.scrollTo({ top: 0 });
      };
    });
    $("#ego").onclick = () => {
      const ex = buildCustomExam();
      if (!ex) return;
      ES.ex = ex;
      ES.state = "run";
      LS.set(EXK, ex);
      drawExam();
      window.scrollTo({ top: 0 });
    };
    upd(false);
  }

  function drawExam() {
    const v = $("#v-exam");
    const ex = ES.ex;
    const cur = ex.qs[ex.i];
    const q = cur && BY[cur.id];
    if (!q) {
      LS.del(EXK);
      ES.state = "setup";
      ES.ex = null;
      return examView();
    }
    const ord = cur.ord;
    const s = SECS[q.s];
    const answered = ex.ans.filter((a) => a !== null).length;

    v.innerHTML = `<div class="ex-top">
        <div>
          <strong>${esc(ex.distName)}</strong>
          <div class="muted mono" style="font-size:13px">Đã làm ${answered}/${ex.qs.length}</div>
        </div>
        <div class="row" style="gap:8px">
          <button type="button" class="btn btn-sm" id="equit">Hủy bài</button>
          <span class="timer" id="tmr">${ex.lim ? fmt(ex.lim - (Date.now() - ex.start)) : fmt(Date.now() - ex.start)}</span>
          <button type="button" class="btn btn-primary btn-sm" id="esub">Nộp bài</button>
        </div>
      </div>
      <div class="ex-grid">
        <div class="qcard">
          <div class="qmeta">
            <strong style="color:var(--ink)">Câu ${ex.i + 1}/${ex.qs.length}</strong>
            <span>· ${esc(s.t)}</span>
          </div>
          <p class="stem">${esc(q.q)}</p>
          <div class="opts">${ord
            .map(
              (oi, k) =>
                `<button type="button" class="opt ${ex.ans[ex.i] === k ? "sel" : ""}" data-k="${k}"><span class="L">${L[k]}</span><span>${esc(q.o[oi])}</span></button>`
            )
            .join("")}</div>
          <div class="qfoot">
            <div class="row" style="gap:8px">
              <button type="button" class="btn btn-sm" id="eprev" ${ex.i ? "" : "disabled"}>← Câu trước</button>
              <button type="button" class="btn btn-sm ${ex.fl[ex.i] ? "btn-danger" : ""}" id="efl">${IC.flag} ${ex.fl[ex.i] ? "Bỏ cờ" : "Gắn cờ"}</button>
              ${bmBtn(q.id)}
            </div>
            <button type="button" class="btn btn-primary" id="enext">${ex.i < ex.qs.length - 1 ? "Câu sau →" : "Xem lại & nộp"}</button>
          </div>
          <p class="kbd-hint">Phím tắt: 1–${ord.length} / A–${L[ord.length - 1]} chọn · ← → chuyển câu · F gắn cờ · S đánh dấu</p>
        </div>
        <div class="navg-panel">
          <div style="font-size:13px;font-weight:700;margin-bottom:8px">Danh sách câu hỏi</div>
          <div class="navg">${ex.qs
            .map((_, k) => `<button type="button" class="${ex.ans[k] !== null ? "a" : ""} ${k === ex.i ? "cur" : ""} ${ex.fl[k] ? "fl" : ""}" data-g="${k}">${k + 1}</button>`)
            .join("")}</div>
          <div class="navg-legend">
            <span><i class="dot" style="background:var(--primary)"></i>Đã làm</span>
            <span><i class="dot" style="background:var(--bad);border-radius:50%"></i>Gắn cờ</span>
            <span><i class="dot" style="border:1px solid var(--line)"></i>Chưa làm</span>
          </div>
        </div>
      </div>`;

    v.querySelectorAll(".opt").forEach((b) => {
      b.onclick = () => {
        const k = +b.dataset.k;
        ex.ans[ex.i] = ex.ans[ex.i] === k ? null : k;
        LS.set(EXK, ex);
        drawExam();
      };
    });
    v.querySelectorAll("[data-g]").forEach((b) => {
      b.onclick = () => {
        ex.i = +b.dataset.g;
        LS.set(EXK, ex);
        drawExam();
      };
    });
    $("#eprev").onclick = () => {
      ex.i--;
      LS.set(EXK, ex);
      drawExam();
    };
    $("#enext").onclick = () => {
      if (ex.i < ex.qs.length - 1) {
        ex.i++;
        LS.set(EXK, ex);
        drawExam();
      } else {
        submitExam(false);
      }
    };
    bindBM(v);
    $("#efl").onclick = () => {
      ex.fl[ex.i] = !ex.fl[ex.i];
      LS.set(EXK, ex);
      drawExam();
    };
    $("#esub").onclick = () => submitExam(false);
    $("#equit").onclick = async () => {
      if (await ask("Hủy bài thi?", "Bài đang làm sẽ bị xóa và không tính vào lịch sử.", "Hủy bài", "Làm tiếp")) {
        clearInterval(ES.tk);
        LS.del(EXK);
        ES.ex = null;
        ES.state = "setup";
        examView();
      }
    };

    clearInterval(ES.tk);
    ES.tk = setInterval(() => {
      const t = $("#tmr");
      if (!t || ES.state !== "run") return clearInterval(ES.tk);
      if (ex.lim) {
        const rem = ex.lim - (Date.now() - ex.start);
        t.textContent = fmt(rem);
        t.classList.toggle("low", rem < 5 * 60000);
        if (rem <= 0) {
          clearInterval(ES.tk);
          submitExam(true);
        }
      } else {
        t.textContent = fmt(Date.now() - ex.start);
      }
    }, 1000);
  }

  async function submitExam(auto) {
    const ex = ES.ex;
    const un = ex.ans.filter((a) => a === null).length;
    const fl = ex.fl.filter(Boolean).length;
    if (!auto) {
      const msg =
        un || fl
          ? `${un ? `Còn <strong>${un} câu chưa làm</strong> (tính là sai). ` : ""}${fl ? `Có <strong>${fl} câu</strong> đang gắn cờ xem lại.` : ""}`
          : "Hai đã trả lời đủ tất cả câu hỏi. Nộp bài để xem điểm và lời giải?";
      if (!(await ask("Nộp bài thi?", msg, "Nộp bài", "Làm tiếp"))) return;
    }
    clearInterval(ES.tk);
    ex.doneAt = Date.now();
    let c = 0;
    ex.qs.forEach((x, k) => {
      const q = BY[x.id];
      const ok = ex.ans[k] !== null && x.ord[ex.ans[k]] === q.a;
      if (ok) c++;
      rec(q.id, ok);
    });
    ex.c = c;
    P.hist.push({
      t: ex.doneAt,
      n: ex.qs.length,
      c,
      exId: ex.exId || null,
      m: ex.distName + (ex.lim ? ` · ${Math.round(ex.lim / 60000)}'` : ""),
    });
    if (P.hist.length > 50) P.hist = P.hist.slice(-50);
    save();
    LS.del(EXK);
    ES.state = "res";
    ES.rf = "all";
    if (auto) await ask("Hết giờ làm bài!", "Hệ thống đã tự động nộp bài.", "Xem kết quả", "");
    drawRes();
    window.scrollTo({ top: 0 });
  }

  function drawRes() {
    const v = $("#v-exam");
    const ex = ES.ex;
    const n = ex.qs.length;
    const res = ex.qs.map((x, k) => {
      const q = BY[x.id];
      const a = ex.ans[k];
      return { q, x, a, k, ok: a !== null && x.ord[a] === q.a, un: a === null };
    });
    const c = res.filter((r) => r.ok).length;
    const sc = (c / n) * 10;
    const verdict =
      sc >= 8.5
        ? "Xuất sắc — giữ phong độ đi thi!"
        : sc >= 7
        ? "Khá tốt — rà lại các chương còn sai bên dưới."
        : sc >= 5
        ? "Đạt yêu cầu — nên rà đủ cả 7 chương và xem lại các mục CĐR."
        : "Cần ôn thêm lý thuyết và làm lại các câu sai.";

    const bs = [1, 2, 3, 4, 5, 6, 7, 0]
      .map((cid) => {
        const items = res.filter((r) => r.q.ch === cid);
        return { ch: CHS.find((x) => x.id === cid), n: items.length, c: items.filter((r) => r.ok).length };
      })
      .filter((b) => b.n);

    const f = ES.rf || "all";
    const list = res.filter(
      (r) => f === "all" || (f === "wrong" && !r.ok) || (f === "un" && r.un) || (f === "fl" && ex.fl[r.k]) || (f === "bm" && BM.has(r.q.id))
    );

    v.innerHTML = `<div class="score-card">
        <div class="score-big">
          <div style="font-size:13px;opacity:.85;margin-bottom:6px">${esc(ex.distName)}</div>
          <div class="num">${sc.toFixed(2)}</div>
          <div style="margin-top:6px;font-weight:600">Đúng ${c}/${n} câu · Thời gian ${fmt(ex.doneAt - ex.start)}</div>
          <p style="margin-top:12px;font-size:14.5px;opacity:.92">${verdict}</p>
        </div>
        <div class="score-side">
          <strong style="font-size:15px">Phân tích theo chương</strong>
          ${bs
            .map(
              (b) => `<div class="br">
                <span>${esc(b.ch.short)}</span>
                <div class="bar"><i class="ok" style="width:${(b.c / b.n) * 100}%"></i></div>
                <strong class="mono" style="text-align:right">${b.c}/${b.n}</strong>
              </div>`
            )
            .join("")}
        </div>
      </div>
      <div class="row" style="margin-bottom:14px">
        <button type="button" class="btn btn-primary" id="rnew">Làm lại đề mới</button>
        <button type="button" class="btn btn-accent" id="rwr" ${c === n ? "disabled" : ""}>Ôn lại ${n - c} câu sai</button>
        <button type="button" class="btn" id="rset">Về danh sách đề</button>
      </div>
      <div class="seg" style="margin-bottom:14px">${[
        ["all", "Tất cả"],
        ["wrong", "Sai / bỏ trống"],
        ["un", "Bỏ trống"],
        ["fl", "Đã gắn cờ"],
        ["bm", "Đã đánh dấu"],
      ]
        .map((t) => `<label><input type="radio" name="rf" value="${t[0]}" ${f === t[0] ? "checked" : ""}>${t[1]}</label>`)
        .join("")}</div>
      ${
        list
          .map(
            (r) => `<div class="rv-item">
              <div class="qmeta">
                <strong style="color:${r.ok ? "var(--ok)" : "var(--bad)"}">Câu ${r.k + 1} · ${r.ok ? "Đúng" : r.un ? "Bỏ trống" : "Sai"}</strong>
                <span>${esc(SECS[r.q.s].t)}</span>
                ${tagHTML(r.q)}
              </div>
              <p style="font-weight:600;margin-bottom:10px;font-size:15.5px">${esc(r.q.q)}</p>
              <div style="margin-bottom:8px">${bmBtn(r.q.id)}</div>
              ${r.x.ord
                .map(
                  (oi, k) =>
                    `<div class="rv-opt ${oi === r.q.a ? "ok" : k === r.a ? "no" : ""}">${L[k]}. ${esc(r.q.o[oi])}${oi === r.q.a ? " ✓" : ""}</div>`
                )
                .join("")}
              ${expHTML(r.q, r.ok ? "ok" : "bad", r.ok ? "Giải thích kiến thức (đúng)" : r.un ? "Giải thích kiến thức (bỏ trống)" : "Giải thích kiến thức (sai)", "", true)}
            </div>`
          )
          .join("") || '<p class="muted">Không có câu nào thuộc nhóm lọc này.</p>'
      }`;

    v.querySelectorAll("input[name=rf]").forEach((r) => {
      r.onchange = () => {
        ES.rf = r.value;
        drawRes();
      };
    });
    bindBM(v);
    $("#rnew").onclick = () => {
      const e2 = ex.exId ? buildPresetExam(D.exams.find((x) => x.id === ex.exId)) : buildCustomExam();
      if (!e2) return;
      ES.ex = e2;
      ES.state = "run";
      LS.set(EXK, e2);
      drawExam();
      window.scrollTo({ top: 0 });
    };
    $("#rwr").onclick = () => {
      const wrongQs = res.filter((r) => !r.ok).map((r) => r.q);
      location.hash = "wrong";
      WS.tab = "wrong";
      startRun("wrong", wrongQs);
    };
    $("#rset").onclick = () => {
      ES.state = "setup";
      ES.ex = null;
      examView();
    };
  }

  // =====================================================================
  // THEORY, COMPARISONS, ESSAYS & QUICK FACTS
  // =====================================================================
  let TS = { tab: "sum", openCh: null, expandAll: false };

  function boldLead(text) {
    const t = esc(text);
    const m = t.match(/^([^:]{2,72}):\s/);
    return m ? `<strong>${m[1]}:</strong> ` + t.slice(m[0].length) : t;
  }

  function theoryView() {
    const v = $("#v-theory");
    const tabs = `<div class="tabs">
      <button type="button" class="tab-btn ${TS.tab === "sum" ? "on" : ""}" data-ttab="sum">7 Chương chi tiết</button>
      <button type="button" class="tab-btn ${TS.tab === "cdr" ? "on" : ""}" data-ttab="cdr">CĐR & giờ học (${(D.cdr || []).reduce((a, c) => a + c.items.length, 0)} mục)</button>
      <button type="button" class="tab-btn ${TS.tab === "cmp" ? "on" : ""}" data-ttab="cmp">So sánh & bảng nhớ</button>
      <button type="button" class="tab-btn ${TS.tab === "essay" ? "on" : ""}" data-ttab="essay">9 câu tự luận HK202</button>
      <button type="button" class="tab-btn ${TS.tab === "facts" ? "on" : ""}" data-ttab="facts">Mốc năm, tác phẩm & bẫy đề</button>
    </div>
    <div class="cdr-note">${IC.tip}<div><strong>Lưu ý từ giảng viên:</strong> ${esc(D.meta.note || "")}</div></div>`;

    let body = "";
    if (TS.tab === "sum") {
      const chOrder = [1, 2, 3, 4, 5, 6, 7, 0];
      const jumpBar = `<div class="th-toolbar">
        <div class="th-jump">
          ${chOrder
            .map((cid) => {
              const ch = CHS.find((c) => c.id === cid);
              return `<button type="button" class="btn btn-sm" data-th-jump="${cid}">${cid === 0 ? "SP1035" : "Ch." + cid}${ch.lt ? " · " + ch.lt + "h" : ""}</button>`;
            })
            .join("")}
        </div>
        <button type="button" class="btn btn-sm" id="thTogAll">${TS.expandAll ? "Thu gọn tất cả" : "Mở tất cả"}</button>
      </div>`;

      body = jumpBar + chOrder
        .map((cid) => {
          const ch = CHS.find((c) => c.id === cid);
          const secs = SECS.map((s, i) => ({ s, i })).filter((x) => x.s.ch === cid);
          const qCnt = D.qs.filter((q) => q.ch === cid).length;
          return `<div class="th-ch-head" id="th-ch-${cid}">
              <h3>${esc(ch.name)}</h3>
              ${ch.lt ? lvTag(ch.lv) : ""}
              <span class="muted" style="font-size:13px">${qCnt} câu hỏi${ch.lt ? ` · ${ch.lt}h LT / ${ch.th}h tự học / ${ch.btl}h BTL` : ""}</span>
            </div>` +
            secs
              .map(
                (x) => {
                  const s = x.s;
                  const sCnt = D.qs.filter((q) => q.s === x.i).length;
                  const isOpen = TS.expandAll || TS.openCh === cid;
                  return `<details class="acc" ${isOpen ? "open" : ""}>
                    <summary>${lvTag(s.lv)} <span>${esc(s.t)}</span> <span class="muted" style="font-size:12.5px;font-weight:500">· ${sCnt} câu</span></summary>
                    <div class="acc-body">
                      <div class="acc-note"><strong>Phạm vi:</strong> ${esc(s.note)}</div>
                      ${
                        s.defs && s.defs.length
                          ? `<div class="th-block"><div class="th-block-title">Khái niệm & công thức cốt lõi</div><div class="th-defs">${s.defs
                              .map((d) => `<div class="th-def-row"><div class="th-def-term">${esc(d[0])}</div><div>${esc(d[1])}</div></div>`)
                              .join("")}</div></div>`
                          : ""
                      }
                      ${
                        s.emph && s.emph.length
                          ? `<div class="acc-emph"><strong>Điểm nóng thường ra thi</strong><ul>${s.emph.map((e) => `<li>${boldLead(e)}</li>`).join("")}</ul></div>`
                          : ""
                      }
                      <div class="th-block">
                        <div class="th-block-title">Kiến thức chi tiết theo giáo trình HK203</div>
                        <ul>${s.sum.map((line) => `<li>${boldLead(line)}</li>`).join("")}</ul>
                      </div>
                      ${
                        s.traps && s.traps.length
                          ? `<div class="th-traps"><strong>Bẫy đề & lưu ý đối chiếu giáo trình</strong><ul>${s.traps.map((tr) => `<li>${boldLead(tr)}</li>`).join("")}</ul></div>`
                          : ""
                      }
                      <div class="row" style="margin-top:14px">
                        <button type="button" class="btn btn-sm btn-primary" data-tsec="${x.i}">${(() => {
                          const sv = getSavedPracticeSummary("sec:" + s.k);
                          return sv ? (sv.done ? `Xem lại mục ${s.k} (${sv.answered}/${sv.n})` : `Tiếp tục mục ${s.k} (${sv.i + 1}/${sv.n})`) : `Luyện mục này (${sCnt})`;
                        })()}</button>
                        <button type="button" class="btn btn-sm" data-tsearch="${s.ch}">Xem câu hỏi Ch.${s.ch}</button>
                      </div>
                    </div>
                  </details>`;
                }
              )
              .join("");
        })
        .join("");
    } else if (TS.tab === "cdr") {
      const cdrs = D.cdr || [];
      body = `<p class="muted" style="font-size:14px;margin-bottom:14px">Toàn văn tổng hợp từ file <em>SP1035_CĐR TỪNG CHƯƠNG_TRỌNG TÂM.pdf</em> (tổng cộng <strong>24h lý thuyết · 48h tự học · 18h BTL</strong>). Dùng danh sách này để rà từng kỹ năng cần nhớ — không bỏ qua chương nào!</p>` +
        cdrs
          .map(
            (c) => `<div class="cdr-card">
              <div class="cdr-card-head">
                <h3>${esc(c.name)}</h3>
                <div class="cdr-hours">
                  <span class="tag tag-exam">${c.lt}h LT</span>
                  <span class="tag">${c.th}h tự học</span>
                  <span class="tag">${c.btl}h BTL</span>
                </div>
              </div>
              <ul class="cdr-list">${c.items.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>
              <div class="row" style="margin-top:12px">
                <button type="button" class="btn btn-sm btn-primary" data-cdr-prac="${c.ch}">${(() => {
                  const sv = getSavedPracticeSummary("ch:" + c.ch);
                  const total = D.qs.filter((q) => q.ch === c.ch).length;
                  return sv ? (sv.done ? `Xem lại Ch.${c.ch} (${sv.answered}/${sv.n})` : `Tiếp tục Ch.${c.ch} (${sv.i + 1}/${sv.n})`) : `Luyện Ch.${c.ch} (${total} câu)`;
                })()}</button>
                <button type="button" class="btn btn-sm" data-cdr-th="${c.ch}">Xem lý thuyết Ch.${c.ch}</button>
              </div>
            </div>`
          )
          .join("");
    } else if (TS.tab === "cmp") {
      const comps = D.compares || [];
      body = `<p class="muted" style="font-size:14px;margin-bottom:14px">Tổng hợp các cặp khái niệm, số liệu và bảng so sánh dễ nhầm nhất khi làm đề trắc nghiệm không tài liệu.</p>` +
        comps
          .map(
            (cm) => `<div class="card" style="margin-bottom:14px">
              <h3 style="font-size:16.5px;margin-bottom:4px">${esc(cm.t)}</h3>
              ${cm.note ? `<p class="muted" style="font-size:13.5px;margin-bottom:12px">${esc(cm.note)}</p>` : ""}
              <div class="cmp-wrap">
                <table class="cmp-table">
                  <thead><tr>${cm.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
                  <tbody>${cm.rows.map((r) => `<tr>${r.map((cell, ci) => `<td class="${ci === 0 ? "cmp-key" : ""}">${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
                </table>
              </div>
            </div>`
          )
          .join("");
    } else if (TS.tab === "essay") {
      body = `<p class="muted" style="font-size:14px;margin-bottom:14px">Dàn ý chi tiết 9 câu trọng tâm trích từ <em>CNXHKH_CuoiKi_HK202.pdf</em> — bám sát cấu trúc đề thi và giúp nối mạch logic khi gặp câu hỏi vận dụng.</p>` +
        D.essays
          .map(
            (es) => `<details class="acc" ${TS.expandAll ? "open" : ""}>
              <summary><span class="ch-num">Câu ${es.num}</span> <span class="tag">Ch.${es.ch}</span> <span>${esc(es.t)}</span></summary>
              <div class="acc-body">
                <ul>${es.pts.map((p) => `<li>${boldLead(p)}</li>`).join("")}</ul>
              </div>
            </details>`
          )
          .join("");
    } else {
      body = D.facts
        .map(
          (fc, idx) => `<div class="card ${idx === D.facts.length - 1 ? "fact-warn" : ""}" style="margin-bottom:14px">
            <h3 style="font-size:17px;margin-bottom:12px">${esc(fc.cat)}</h3>
            <div class="fact-table">
              ${fc.items.map((it) => `<div class="fact-row"><div class="fact-key">${esc(it[0])}</div><div>${esc(it[1])}</div></div>`).join("")}
            </div>
          </div>`
        )
        .join("");
    }

    v.innerHTML = `<div class="page-head">
        <div>
          <h1>Lý thuyết & đề cương</h1>
          <p>Hệ thống đầy đủ 7 chương từ giáo trình HK203, đề cương 9 câu HK202, bảng CĐR trọng tâm SP1035 và đối chiếu lệch đáp án đề cũ</p>
        </div>
      </div>${tabs}${body}`;

    TS.openCh = null;
    v.querySelectorAll("[data-ttab]").forEach((b) => {
      b.onclick = () => {
        TS.tab = b.dataset.ttab;
        theoryView();
      };
    });
    const tog = $("#thTogAll");
    if (tog) {
      tog.onclick = () => {
        TS.expandAll = !TS.expandAll;
        theoryView();
      };
    }
    v.querySelectorAll("[data-th-jump]").forEach((b) => {
      b.onclick = () => {
        const el = $(`#th-ch-${b.dataset.thJump}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });
    v.querySelectorAll("[data-tsec]").forEach((b) => {
      b.onclick = () => {
        const si = +b.dataset.tsec;
        const s = SECS[si];
        const list = D.qs.filter((q) => q.s === si);
        openPracticeScope("sec:" + s.k, "Mục " + s.k, list, "seq");
      };
    });
    v.querySelectorAll("[data-tsearch]").forEach((b) => {
      b.onclick = () => {
        SS.ch = b.dataset.tsearch;
        SS.q = "";
        SS.src = "all";
        location.hash = "search";
      };
    });
    v.querySelectorAll("[data-cdr-prac]").forEach((b) => {
      b.onclick = () => {
        const cid = +b.dataset.cdrPrac;
        const list = D.qs.filter((q) => q.ch === cid);
        openPracticeScope("ch:" + cid, "Chương " + cid, list, "seq");
      };
    });
    v.querySelectorAll("[data-cdr-th]").forEach((b) => {
      b.onclick = () => {
        TS.tab = "sum";
        TS.openCh = +b.dataset.cdrTh;
        theoryView();
      };
    });
  }

  // =====================================================================
  // INSTANT SEARCH (accent-insensitive Vietnamese!)
  // =====================================================================
  let SS = { q: "", ch: "all", src: "all", showAns: true };

  function searchView() {
    const v = $("#v-search");
    v.innerHTML = `<div class="page-head">
        <div>
          <h1>Tra cứu ngân hàng câu hỏi</h1>
          <p>Tìm nhanh không phân biệt dấu (vd: gõ <code>dan chu</code>, <code>ton giao</code>, <code>2045</code>)</p>
        </div>
      </div>
      <div class="search-bar">
        <input type="search" id="sq" placeholder="Nhập từ khóa câu hỏi, đáp án hoặc giải thích…" value="${esc(SS.q)}" autocomplete="off">
        <select id="sch" aria-label="Lọc theo chương">
          <option value="all" ${SS.ch === "all" ? "selected" : ""}>Tất cả chương</option>
          ${[1, 2, 3, 4, 5, 6, 7, 0].map((id) => `<option value="${id}" ${SS.ch === String(id) ? "selected" : ""}>${esc(CHS.find((c) => c.id === id).short)}</option>`).join("")}
        </select>
        <select id="ssrc" aria-label="Lọc theo nguồn">
          <option value="all" ${SS.src === "all" ? "selected" : ""}>Tất cả nguồn</option>
          <option value="de_thi" ${SS.src === "de_thi" ? "selected" : ""}>Đề thi gốc</option>
          <option value="lms" ${SS.src === "lms" ? "selected" : ""}>Quiz BK-LMS</option>
          <option value="nh150" ${SS.src === "nh150" ? "selected" : ""}>Ngân hàng 150</option>
          <option value="ot215" ${SS.src === "ot215" ? "selected" : ""}>215 câu cũ</option>
          <option value="vd" ${SS.src === "vd" ? "selected" : ""}>Vận dụng</option>
          <option value="sp" ${SS.src === "sp" ? "selected" : ""}>SP1035 cũ</option>
          <option value="cdr_moi" ${SS.src === "cdr_moi" ? "selected" : ""}>CĐR mới (tự soạn)</option>
        </select>
        <button type="button" class="btn" id="sans">${SS.showAns ? "Ẩn đáp án" : "Hiện đáp án"}</button>
      </div>
      <div id="scount" class="muted" style="font-size:13.5px;margin-bottom:10px"></div>
      <div id="sres"></div>`;

    const renderRes = () => {
      const needle = fold(SS.q.trim());
      const hits = D.qs.filter((q) => {
        if (SS.ch !== "all" && q.ch !== +SS.ch) return false;
        if (SS.src !== "all" && !q.g.includes(SS.src)) return false;
        if (!needle) return true;
        return fold(q.q + " " + q.o.join(" ") + " " + (q.e || "")).includes(needle);
      });
      const shown = hits.slice(0, 60);
      $("#scount").textContent = `Tìm thấy ${hits.length} câu${hits.length > 60 ? " (hiển thị 60 câu đầu — gõ thêm từ khóa để thu hẹp)" : ""}.`;
      $("#sres").innerHTML =
        shown
          .map(
            (q) => `<div class="search-result">
              <div class="qmeta">
                <span class="ch-num">Ch.${q.ch}</span>
                <span>${esc(SECS[q.s].k)}</span>
                ${tagHTML(q)}
              </div>
              <p style="font-weight:600;margin-bottom:10px;font-size:15.5px">${esc(q.q)}</p>
              ${q.o
                .map(
                  (o, k) =>
                    `<div class="rv-opt ${SS.showAns && k === q.a ? "ok" : ""}">${L[k]}. ${esc(o)}${SS.showAns && k === q.a ? " ✓" : ""}</div>`
                )
                .join("")}
              ${SS.showAns ? expHTML(q, "neutral", "Giải thích theo giáo trình", "", true) : ""}
              <div class="row" style="margin-top:10px">${bmBtn(q.id)}</div>
            </div>`
          )
          .join("") || '<div class="card done-card"><p>Không tìm thấy câu hỏi nào khớp từ khóa.</p></div>';
      bindBM($("#sres"));
    };

    let timer = null;
    $("#sq").oninput = (e) => {
      SS.q = e.target.value;
      clearTimeout(timer);
      timer = setTimeout(renderRes, 120);
    };
    $("#sch").onchange = (e) => {
      SS.ch = e.target.value;
      renderRes();
    };
    $("#ssrc").onchange = (e) => {
      SS.src = e.target.value;
      renderRes();
    };
    $("#sans").onclick = () => {
      SS.showAns = !SS.showAns;
      $("#sans").textContent = SS.showAns ? "Ẩn đáp án" : "Hiện đáp án";
      renderRes();
    };
    renderRes();
  }

  // =====================================================================
  // ROUTER & KEYBOARD SHORTCUTS
  // =====================================================================
  function bindGo(root) {
    root.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => {
        const dest = b.dataset.go;
        location.hash = dest;
        if (dest === "wrong" && WR.size) {
          WS.tab = "wrong";
          WS.paused = true;
        }
      };
    });
  }

  function route() {
    if (!D) return;
    let r = (location.hash || "#home").slice(1);
    if (r === "cards") {
      location.hash = "practice";
      return;
    }
    if (!NAV.some((n) => n.id === r)) r = "home";
    clearInterval(ES.tk);
    $$(".view").forEach((v) => v.classList.toggle("on", v.id === "v-" + r));
    $$("[data-r]").forEach((a) => a.classList.toggle("on", a.dataset.r === r));
    if (r === "home") homeView();
    else if (r === "practice") PS.run && !PS.run.done && !PS.paused ? drawQ(PS.run) : practiceSetup();
    else if (r === "wrong") wrongView();
    else if (r === "exam") examView();
    else if (r === "theory") theoryView();
    else if (r === "search") searchView();
    updBadges();
  }

  window.addEventListener("hashchange", () => {
    route();
    window.scrollTo({ top: 0 });
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, select, textarea") || $("#dlg").open) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const r = (location.hash || "#home").slice(1);
    const k = e.key.toLowerCase();

    if (k === "s") {
      const b = $("#v-" + r + " [data-bm]");
      if (b) {
        b.click();
        e.preventDefault();
      }
      return;
    }

    const idx = "1234".indexOf(k) >= 0 ? "1234".indexOf(k) : "abcd".indexOf(k);
    if (r === "practice" || r === "wrong") {
      const v = $("#v-" + r);
      if (idx >= 0) {
        const b = v.querySelectorAll(".opt")[idx];
        if (b && !b.disabled) {
          b.click();
          e.preventDefault();
        }
      } else if (e.key === "Enter" || e.key === "ArrowRight") {
        const n = $("#qnext");
        if (n && !n.disabled) {
          n.click();
          e.preventDefault();
        }
      } else if (e.key === "ArrowLeft") {
        const p = $("#qprev");
        if (p && !p.disabled) {
          p.click();
          e.preventDefault();
        }
      }
    } else if (r === "exam" && ES.state === "run") {
      const v = $("#v-exam");
      if (idx >= 0) {
        const b = v.querySelectorAll(".opt")[idx];
        if (b) b.click();
      } else if (e.key === "ArrowRight") {
        $("#enext") && $("#enext").click();
      } else if (e.key === "ArrowLeft") {
        const p = $("#eprev");
        if (p && !p.disabled) p.click();
      } else if (k === "f") {
        $("#efl") && $("#efl").click();
      }
    }
  });

  // Boot
  try {
    D = window.CNXH_DATA;
    if (!D || !Array.isArray(D.qs)) throw new Error("Missing data");
    SECS = D.secs;
    CHS = D.chapters;
    D.qs.forEach((q) => (BY[q.id] = q));
    WR = new Set([...WR].filter((id) => BY[id]));
    MA = new Set([...MA].filter((id) => BY[id]));
    BM = new Set([...BM].filter((id) => BY[id]));
    PS.sel = defSel();
    ES.sel = defSel();
    loadAllSessions();
    PS.run = SESS.lastPrac ? getSession(SESS.lastPrac) : null;
    if (PS.run && PS.run.done) PS.paused = true;
    WS.run = getSession("w:wrong") || getSession("w:bm") || null;
    if (WS.run && WS.run.done) WS.paused = true;
    buildNav();
    $("#loading").remove();
    route();
  } catch (err) {
    $("#loading").textContent = "Không tải được data.js. Vui lòng giữ index.html, styles.css, app.js, data.js trong cùng một thư mục.";
    console.error(err);
  }
})();
