/* ==========================================================
  - Mobile nav toggle
  - Reveal on scroll (fade-in)
  - Parallax (light)
  - Calendar demo (Airbnb-like)
  - Contact form validation (front only)
========================================================== */

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Year

  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  // Mobile nav
  const navToggle = $(".nav-toggle");
  const globalNav = $("#globalNav");
  if (navToggle && globalNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = globalNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Close nav on link click (mobile)

    $$("#globalNav a").forEach(a => {
      a.addEventListener("click", () => {
        globalNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal (IntersectionObserver)
  const revealEls = $$(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const delay = e.target.getAttribute("data-reveal-delay");
          if (delay) e.target.style.transitionDelay = `${Number(delay)}ms`;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  revealEls.forEach((el) => io.observe(el));

  // Parallax (very light)
  const parallaxFigures = $$(".parallax");
  const onScroll = () => {
    const y = window.scrollY || 0;
    parallaxFigures.forEach((fig) => {
      const img = $("img", fig);
      if (!img) return;
      const rect = fig.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const viewportCenter = window.innerHeight / 2;
      const delta = (center - viewportCenter) / window.innerHeight;
      const translate = Math.max(-10, Math.min(10, delta * 18));
      img.style.transform = `translateY(${translate}px) scale(1.03)`;
    });
  };
  window.addEventListener("scroll", () => window.requestAnimationFrame(onScroll), { passive: true });
  onScroll();

  // ==========================================================
  // Calendar Demo (index only)
  // ==========================================================
  const calRoot = $("[data-calendar]");
  const btnPrev = $("[data-cal-prev]");
  const btnNext = $("[data-cal-next]");
  const btnToday = $("[data-cal-today]");

  if (calRoot) {
    // status demo: ok/ng/maybe
    const STATUS = ["ok", "ok", "ok", "maybe", "ng"];

    let viewDate = new Date();
    viewDate.setDate(1);

    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

    function buildCalendar() {
      calRoot.innerHTML = "";

      const year = viewDate.getFullYear();
      const month = viewDate.getMonth();

      const first = new Date(year, month, 1);
      const last = new Date(year, month + 1, 0);
      const startDay = first.getDay(); // 0=Sun

      // header row (weekday)
      const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
      weekdays.forEach((w, i) => {
        const el = document.createElement("div");
        el.className = "cal-cell";
        el.style.minHeight = "48px";
        el.style.display = "grid";
        el.style.placeItems = "center";
        el.style.background = "rgba(30,58,138,.06)";
        el.style.borderColor = "rgba(30,58,138,.10)";
        el.style.fontWeight = "900";
        el.style.color = "rgba(30,58,138,.92)";
        el.textContent = w;
        calRoot.appendChild(el);
      });

      // blanks
      for (let i = 0; i < startDay; i++) {
        const blank = document.createElement("div");
        blank.className = "cal-cell";
        blank.style.opacity = "0.35";
        blank.innerHTML = `<div class="day"></div>`;
        calRoot.appendChild(blank);
      }

      // days
      for (let day = 1; day <= last.getDate(); day++) {
        const d = new Date(year, month, day);

        // demo status (deterministic-ish)
        const seed = (year + (month + 1) * 17 + day * 7) % STATUS.length;
        const st = STATUS[seed];

        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "cal-cell";
        cell.setAttribute("aria-label", `${fmt(d)} の空き状況`);
        cell.style.textAlign = "left";

        const label =
          st === "ok" ? "空き" : st === "ng" ? "満" : "調整中";

        cell.innerHTML = `
          <div class="day">${day}</div>
          <div class="status ${st}">
            <span>${label}</span>
          </div>
        `;

        cell.addEventListener("click", () => {
          // “Airbnb的”に、選択した日をCTAに反映（ダミー）
          const cta = $(".calendar-cta a.btn-accent");
          if (cta) {
            cta.textContent = `${fmt(d)} で問い合わせる`;
            cta.setAttribute("href", `./contact.html?date=${encodeURIComponent(fmt(d))}`);
          }
          // 軽いフィードバック
          cell.style.boxShadow = "0 18px 40px rgba(249,115,22,.18)";
          setTimeout(() => (cell.style.boxShadow = ""), 450);
        });

        calRoot.appendChild(cell);
      }
    }

    const shiftMonth = (delta) => {
      viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1);
      buildCalendar();
    };

    btnPrev && btnPrev.addEventListener("click", () => shiftMonth(-1));
    btnNext && btnNext.addEventListener("click", () => shiftMonth(1));
    btnToday && btnToday.addEventListener("click", () => {
      const now = new Date();
      viewDate = new Date(now.getFullYear(), now.getMonth(), 1);
      buildCalendar();
    });

    buildCalendar();
  }

  // ==========================================================
  // Contact form validation (contact only)
  // ==========================================================
  const form = $("#contactForm");
  const formResult = $("#formResult");
  if (form) {
    // URLパラメータ date を本文に自動反映（indexのカレンダーから遷移した場合）
    const params = new URLSearchParams(location.search);
    const date = params.get("date");
    if (date) {
      const ta = form.querySelector('textarea[name="message"]');
      if (ta && !ta.value.trim()) {
        ta.value = `希望日程：${date}\n希望プラン：\n受け渡し：\n用途：\n備考：`;
      }
    }

    const setError = (name, msg) => {
      const el = document.querySelector(`[data-error-for="${name}"]`);
      if (el) el.textContent = msg || "";
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const fd = new FormData(form);
      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const message = String(fd.get("message") || "").trim();
      const consent = fd.get("consent");

      let ok = true;

      // reset
      ["name", "email", "message", "consent"].forEach((k) => setError(k, ""));

      if (!name) { setError("name", "お名前を入力してください。"); ok = false; }
      if (!email) {
        setError("email", "メールを入力してください。"); ok = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("email", "メール形式が正しくありません。"); ok = false;
      }
      if (!message) { setError("message", "お問い合わせ内容を入力してください。"); ok = false; }
      if (!consent) { setError("consent", "同意が必要です。"); ok = false; }

      if (!ok) {
        formResult.classList.add("is-show");
        formResult.textContent = "入力内容をご確認ください。";
        return;
      }

      // ここで実運用はfetchでAPIへ送信する
      // fetch('/api/contact', { method:'POST', body: fd })

      formResult.classList.add("is-show");
      formResult.textContent = "送信を受け付けました（デモ）。担当よりご連絡いたします。";
      form.reset();
    });
  }
})();