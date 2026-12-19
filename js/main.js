/* ==========================================================================
   AHMED RANKS — main.js
   Core UI engine: navigation, GSAP motion, counters, confetti,
   Toastify social-proof, Fancybox gallery, Swiper testimonials, tilt/glass
   sheen and WhatsApp form routing.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     0. CONFIG & HELPERS
  --------------------------------------------------------------------- */
  const CONFIG = {
    phoneDisplay: "0305 8258493",
    phoneTel: "+923058258493",
    whatsapp: "923058258493",
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  // Mouse events also work inside previews that report no hover capability.
  const pointerHover = matchMedia("(any-hover:hover)");
  const enableHover = e => {
    if (e.pointerType === "mouse" || e.pointerType === "pen") {
      document.body.classList.add("card-hover");
    } else if (e.pointerType === "touch") {
      document.body.classList.remove("card-hover");
    }
  };
  document.addEventListener("pointerover", enableHover, true);
  document.addEventListener("pointerdown", enableHover, true);
  window.addEventListener("blur", () => document.body.classList.remove("card-hover"));
  window.addEventListener("focus", () => {
    if (pointerHover.matches) document.body.classList.add("card-hover");
  });

  /* ---------------------------------------------------------------------
     1. NAVBAR — frosted state on scroll + scroll-progress bar
  --------------------------------------------------------------------- */
  const navbar = $("#mainNav");
  const progress = $("#scrollProgress");

  function onScroll() {
    if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 40);
    if (progress) {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      progress.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Keyboard navigation: Home returns to the document start, End to its end. */
  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "Home" && event.key !== "End") return;
    const target = event.target;
    if (target instanceof HTMLElement && (
      target.isContentEditable || target.matches("input, textarea, select, button, [role='textbox']")
    )) return;
    event.preventDefault();
    const top = event.key === "Home" ? 0 : document.documentElement.scrollHeight;
    window.scrollTo({ top, behavior: CONFIG.reducedMotion ? "auto" : "smooth" });
  });

  const dock = $(".wave-dock");
  if (dock) {
    const tabs = $$(".dock-tab", dock);
    const home = tabs.find(t => t.hasAttribute("aria-current"));
    const anchors = tabs.filter(t => t.getAttribute("href")?.startsWith("#"));

    let current = home;
    function showTab(tab) {

      dock.style.setProperty("--slot", tabs.indexOf(tab));
      tabs.forEach(t => t.classList.toggle("lit", t === tab));
    }
    function sync() {
      const selected = anchors.find(t => {
        const rect = $(t.hash).getBoundingClientRect();
        return rect.top <= innerHeight * .42 && rect.bottom > innerHeight * .42;
      }) || home;
      if (current !== selected) {
        current.removeAttribute("aria-current");
        current = selected;
        current.setAttribute("aria-current", current === home ? "page" : "location");
        showTab(current);
      }
    }
    tabs.forEach(t => {
      t.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") showTab(t); });
      t.addEventListener("focus", () => showTab(t));
    });
    dock.addEventListener("pointerleave", () => showTab(current));
    dock.addEventListener("focusout", () => showTab(current));
    window.addEventListener("resize", () => showTab(current));
    window.addEventListener("scroll", sync, { passive:true });
    showTab(current);
    sync();
  }

  /* ---------------------------------------------------------------------
     2. GSAP — register plugin + scroll reveals
  --------------------------------------------------------------------- */
  const hasGSAP = typeof window.gsap !== "undefined";
  if (hasGSAP && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    /* Entrance reveal variants (data-reveal="up|left|right|zoom|flip") */
    $$("[data-reveal]").forEach((el) => {
      const variant = el.dataset.reveal || "up";
      const delay = parseFloat(el.dataset.revealDelay || 0);
      const from = { opacity: 0, duration: 1, ease: "power3.out", delay };
      if (variant === "up")    Object.assign(from, { y: 56 });
      if (variant === "left")  Object.assign(from, { x: -64 });
      if (variant === "right") Object.assign(from, { x: 64 });
      if (variant === "zoom")  Object.assign(from, { scale: .88, y: 30 });
      if (variant === "flip")  Object.assign(from, { rotationX: 55, y: 46, transformPerspective: 900 });
      gsap.from(el, { ...from, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });

    /* Staggered groups (cards grids) */
    $$("[data-reveal-group]").forEach((group) => {
      gsap.from(group.children, {
        opacity: 0, y: 60, scale: .96, duration: .9, stagger: .12, ease: "power3.out",
        scrollTrigger: { trigger: group, start: "top 86%", once: true }
      });
    });

    /* Recalculate every scroll trigger once all CSS/fonts/images are fully
       loaded — guarantees reveal sections (e.g. Client Love swiper) can never
       get stuck invisible from late layout shifts */
    window.addEventListener("load", () => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });

    /* Hero intro timeline */
    const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });
    heroTl
      .from(".hero .eyebrow", { y: 30, opacity: 0, duration: .8 })
      .from(".hero-title .line", { y: 70, opacity: 0, duration: 1, stagger: .12 }, "-=.4")
      .from(".hero-sub", { y: 40, opacity: 0, duration: .9 }, "-=.6")
      .from(".hero-badges .hero-badge", { y: 24, opacity: 0, duration: .6, stagger: .08 }, "-=.5")
      .from(".hero-cta > *", { y: 26, opacity: 0, duration: .7, stagger: .1 }, "-=.4")
      .from(".hero-visual", { opacity: 0, scale: .9, rotationY: -12, duration: 1.2, transformPerspective: 1200 }, "-=.7")
      .from(".float-chip", { scale: 0, opacity: 0, duration: .7, stagger: .15, ease: "back.out(2)" }, "-=.6");

    /* Aurora blob drift (continuous, cheap transforms) */
    if (!CONFIG.reducedMotion && matchMedia("(min-width:992px)").matches) {
      $$(".blob").forEach((b, i) => {
        gsap.to(b, {
          x: () => rand(-90, 90), y: () => rand(-70, 70), scale: () => 1 + Math.random() * .35,
          duration: 9 + i * 2, repeat: -1, yoyo: true, ease: "sine.inOut"
        });
      });
    }

    /* Process timeline line fill */
    const lineFill = $(".process-line-fill");
    if (lineFill) {
      gsap.to(lineFill, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: ".process-track", start: "top 70%", end: "bottom 60%", scrub: .6 }
      });
    }

    /* LinkedIn score bars */
    $$(".li-bar span").forEach((bar) => {
      ScrollTrigger.create({
        trigger: bar, start: "top 90%", once: true,
        onEnter: () => { bar.style.width = bar.dataset.width || "90%"; }
      });
    });

    /* Parallax on case-study / section images */
    $$("[data-parallax]").forEach((el) => {
      gsap.to(el, {
        y: () => -60, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  }

  /* ---------------------------------------------------------------------
     2b. BUTTER-SMOOTH SCROLLING (Lenis) — synced with GSAP & ScrollTrigger
  --------------------------------------------------------------------- */
  if (matchMedia("(min-width: 992px) and (pointer:fine)").matches && window.Lenis && hasGSAP && window.ScrollTrigger && !CONFIG.reducedMotion) {
    const lenis = new Lenis({
      duration: 1.15,          // inertia length — elegant, not floaty
      smoothWheel: true,
      touchMultiplier: 1.7,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
    /* Lenis owns scrolling now — disable native CSS smooth to avoid fights */
    document.documentElement.style.scrollBehavior = "auto";
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    /* Anchor links glide to their section with navbar offset */
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (!id || id.length < 2) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: -92, duration: 1.35 });

      });
    });
    window.ARLenis = lenis; // exposed for debugging / future use
  }

  /* ---------------------------------------------------------------------
     3. ANIMATED COUNTERS (stats)
  --------------------------------------------------------------------- */
  const counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const prefix = el.dataset.prefix || "";
        const dur = 2000;
        const t0 = performance.now();
        (function tick(now) {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 4); // easeOutQuart
          el.textContent = prefix + Math.round(target * eased).toLocaleString("en-PK") + suffix;
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
        cio.unobserve(el);
      });
    }, { threshold: .5 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------------------------------------------------------------------
     4. HERO TYPE-ROTATOR (words that sell)
  --------------------------------------------------------------------- */
  const rotator = $("#rotator");
  if (rotator) {
    const words = (rotator.dataset.words || "leads,revenue,rankings,customers,pipe").split(",");
    let wi = 0, ci = words[0].length, deleting = false;
    (function type() {
      const word = words[wi];
      ci += deleting ? -1 : 1;
      rotator.textContent = word.slice(0, ci);
      let wait = deleting ? 45 : 95;
      if (!deleting && ci === word.length) { wait = 1700; deleting = true; }
      else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; wait = 320; }
      setTimeout(type, wait);
    })();
  }

  /* ---------------------------------------------------------------------
     5. 3D TILT + CURSOR SHEEN on glass cards
  --------------------------------------------------------------------- */
  if (!CONFIG.reducedMotion && pointerHover.matches) {
    /* Sheen-only cards (no tilt) still track cursor for the light glare */
    $$(".glass-card, .price-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    });
  }

  /* ---------------------------------------------------------------------
     7. CONFETTI — exposed for CTA clicks, form success & chatbot only
        (auto-burst on page load removed per client request)
  --------------------------------------------------------------------- */
  window.ARConfetti = {
    burst(originX = .5) {
      if (!window.confetti || CONFIG.reducedMotion) return;
      confetti({ particleCount: 90, spread: 75, origin: { x: originX, y: .6 }, colors: ["#059669", "#10B981", "#059669", "#34D399", "#FFFFFF"], disableForReducedMotion: true });
    },
    celebrate() {
      if (!window.confetti || CONFIG.reducedMotion) return;
      const end = Date.now() + 1200;
      (function frame() {
        confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: .7 }, colors: ["#059669", "#10B981", "#34D399"], disableForReducedMotion: true });
        confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: .7 }, colors: ["#34D399", "#059669", "#FFFFFF"], disableForReducedMotion: true });
        if (Date.now() < end) requestAnimationFrame(frame);
      })();
    }
  };

  /* ---------------------------------------------------------------------
     8. TOASTIFY — live social-proof purchase notifications (bottom-center)
  --------------------------------------------------------------------- */
  const PROOFS = [
    { flag: "🇵🇰", name: "Ayesha Siddiqui",  city: "Karachi",    svc: "Social Media Management" },
    { flag: "🇵🇰", name: "Bilal Ahmed Khan", city: "Lahore",     svc: "WordPress Website Package" },
    { flag: "🇮🇳", name: "Priya Sharma",     city: "Mumbai",     svc: "Performance Marketing Sprint" },
    { flag: "🇸🇦", name: "Abdulrahman Al-Harbi", city: "Riyadh", svc: "LinkedIn Profile Optimization" },
    { flag: "🇦🇪", name: "Fatima Al-Mansouri", city: "Dubai",    svc: "SEO Growth Retainer" },
    { flag: "🇵🇰", name: "Hamza Tariq",      city: "Islamabad",  svc: "Brand Identity & Logo Design" },
    { flag: "🇮🇳", name: "Rohan Mehta",      city: "Delhi",      svc: "Google Ads Management" },
    { flag: "🇵🇰", name: "Mariam Baloch",    city: "Quetta",     svc: "E-commerce Web Development" },
    { flag: "🇸🇦", name: "Khalid Al-Otaibi", city: "Jeddah",     svc: "Meta Ads Lead Generation" },
    { flag: "🇦🇪", name: "Sara Abdelaziz",   city: "Abu Dhabi",  svc: "UI/UX Design Sprint" },
    { flag: "🇮🇳", name: "Arjun Nair",       city: "Bengaluru",  svc: "Technical SEO Audit" },
    { flag: "🇵🇰", name: "Usman Ghani",      city: "Faisalabad", svc: "Shopify Store Setup" }
  ];
  const TIMES = ["2 minutes ago", "6 minutes ago", "11 minutes ago", "just now", "14 minutes ago", "4 minutes ago"];
  let proofQueue = [];
  function nextProof() {
    if (!proofQueue.length) proofQueue = [...PROOFS].sort(() => Math.random() - .5);
    return proofQueue.pop();
  }
  function showProof() {
    if (!window.Toastify || document.hidden || matchMedia("(max-width:991.98px)").matches) return;
    const p = nextProof();
    Toastify({
      text: `<span class="proof-flag">${p.flag}</span> <span class="proof-name">${p.name}</span> from ${p.city} purchased <span class="proof-svc">${p.svc}</span><span class="proof-time"><i class="fa-solid fa-circle-check"></i> Verified order · ${TIMES[rand(0, TIMES.length - 1)]}</span>`,
      escapeMarkup: false,
      duration: 6500,
      gravity: "bottom",
      position: "center",
      stopOnFocus: true,
      close: true,          // ✕ dismiss button — visitors can cancel notifications
      offset: { y: 96 },
      className: "ar-proof"
    }).showToast();
  }
  if (window.Toastify) {
    setTimeout(showProof, 9000);   // first proof after landing
    setInterval(showProof, 28000); // steady, non-annoying rhythm (skipped when tab hidden)
  }

  /* ---------------------------------------------------------------------
     9. FANCYBOX — media lightbox binding
  --------------------------------------------------------------------- */
  if (window.Fancybox) {
    Fancybox.bind("[data-fancybox]", {   // covers case studies + certificates
      groupAll: false,
      Toolbar: { display: { left: ["infobar"], middle: ["zoomIn", "zoomOut", "toggle1to1"], right: ["slideshow", "fullScreen", "close"] } },
      Images: { zoom: true },
      Html: { videoRatio: 16 / 9 }
    });
  }

  /* ---------------------------------------------------------------------
     10. SWIPER — testimonial slider
  --------------------------------------------------------------------- */
  if (window.Swiper && $(".testi-swiper")) {
    new Swiper(".testi-swiper", {
      slidesPerView: 1,
      spaceBetween: 24,
      loop: true,
      grabCursor: true,
      autoplay: { delay: 5200, disableOnInteraction: false, pauseOnMouseEnter: true },
      pagination: { el: ".testi-swiper .swiper-pagination", clickable: true },
      navigation: { nextEl: ".testi-next", prevEl: ".testi-prev" },
      breakpoints: { 768: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } }
    });
  }

  /* ---------------------------------------------------------------------
     11. CONTACT FORM → WhatsApp hand-off (never loses a lead)
  --------------------------------------------------------------------- */
  const leadForm = $("#leadForm");
  if (leadForm) {
    leadForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(leadForm);
      const msg =
        `*New Growth Request — ahmedranks.com*%0A` +
        `👤 Name: ${encodeURIComponent(data.get("name") || "-")}%0A` +
        `📧 Email: ${encodeURIComponent(data.get("email") || "-")}%0A` +
        `📱 Phone: ${encodeURIComponent(data.get("phone") || "-")}%0A` +
        `🎯 Service: ${encodeURIComponent(data.get("service") || "-")}%0A` +
        `💬 Details: ${encodeURIComponent(data.get("message") || "-")}`;
      window.ARConfetti.burst(.5);
      window.open(`https://wa.me/${CONFIG.whatsapp}?text=${msg}`, "_blank", "noopener");
      leadForm.reset();
      if (window.Toastify) Toastify({ text: "✅ Shukria! Opening WhatsApp so nothing gets lost in email…", duration: 4200, gravity: "bottom", position: "center", close: true, className: "ar-proof" }).showToast();
    });
  }

  /* ---------------------------------------------------------------------
     12. PRICING CTA micro-confetti
  --------------------------------------------------------------------- */
  $$("[data-confetti-click]").forEach((btn) => {
    btn.addEventListener("click", () => window.ARConfetti.burst(Math.random() * .6 + .2));
  });

  /* ---------------------------------------------------------------------
     13. FOOTER YEAR
  --------------------------------------------------------------------- */
  $$(".js-year").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
