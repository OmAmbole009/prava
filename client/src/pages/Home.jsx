import { EARTH_CLIP } from "@/lib/scene";
import { useEffect, useRef, useState } from "react";

// Landing page: a full-bleed hero featuring one of Prava's three pillars.
// The layout is a fixed 1353 x 1163 composition: every length is N * --u, where
// --u is one design pixel. The side buttons swap the featured pillar. All three
// cut-outs sit in both slots and are revealed by class, never by changing src,
// so a switch paints in the same frame instead of waiting on a 2048px download.

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
// The three pillars are also the workflow, in order: upload, compute, approve.
const ORDER = ["documents", "gst", "review"];
const PILLARS = {
  documents: {
    name: "Documents",
    step: "STEP 01",
    clip: EARTH_CLIP,
    still: `${CDN}hf_20260827_202133_508c64b8-a31e-4290-bdfc-1187df70e0a6.png`,
    cut: `${CDN}hf_20260827_202005_3346cc4d-ec3b-44ab-825c-b18e49f5021a.png`,
    lede: "Drop in bills, receipts and bank statements. AI reads every line.",
    facts: ["PDFs and photos", "GSTIN and tax-slab aware", "Sorted automatically"],
  },
  gst: {
    name: "GST",
    step: "STEP 02",
    clip: `${CDN}hf_20260827_202422_b211cd74-013b-4dd3-bfd0-64491d8696fa.mp4`,
    still: `${CDN}hf_20260827_202133_cf55d1d8-7b59-4a64-80da-d72052ae974e.png`,
    cut: `${CDN}hf_20260827_202012_640b239a-d08a-4200-adb2-741bbe129ac8.png`,
    lede: "Your GST position, worked out from your own records.",
    facts: ["CGST, SGST and IGST", "Input credit matched", "Issues flagged early"],
  },
  review: {
    name: "Review",
    step: "STEP 03",
    clip: `${CDN}hf_20260827_202422_51eae59a-2459-4c84-907c-cc5edfe5fea7.mp4`,
    still: `${CDN}hf_20260827_202133_0ba6de7c-285d-43dc-b7ab-8c54c73707cb.png`,
    cut: `${CDN}hf_20260827_202018_3d559490-f613-4ed7-a3bb-3b7e9fc90fb8.png`,
    lede: "A real Chartered Accountant checks the working and signs off.",
    facts: ["Certified CA sign-off", "Tied to one version", "Nothing filed without you"],
  },
};

// The intro explains Prava once per browser session, then the camera pulls back
// to the hero. Returning in the same session lands straight on the hero.
const INTRO_KEY = "prava.introSeen";
const INTRO_PILLARS = [
  ["Documents", "Bills and statements, read by AI."],
  ["GST", "Worked out, credit matched."],
  ["Review", "Signed off by a real CA."],
];

const reducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const startPhase = () => {
  try {
    return sessionStorage.getItem(INTRO_KEY) ? "hero" : "intro";
  } catch {
    return "intro";
  }
};

// Where the login transition goes: only Prava's own sign-in pages.
const LEAVE_TO = /^\/(login|ca\/login)(\/|\?|#|$)/;

export default function Home() {
  const [featured, setFeatured] = useState("documents");
  const [open, setOpen] = useState(false);
  // intro: zoomed into the Earth, explaining Prava · enter: pulling back ·
  // hero: the switcher · leave: diving into the Earth on the way to sign-in.
  const [phase, setPhase] = useState(startPhase);
  // Hidden from the first frame when the hero entrance will play, so it never flashes.
  const [anim, setAnim] = useState(() => phase === "hero" && !reducedMotion());
  const [play, setPlay] = useState(false);
  const [fromIntro, setFromIntro] = useState(false);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const clips = useRef({});
  const burgerRef = useRef(null);
  const linksRef = useRef(null);

  const [left, right] = ORDER.filter((k) => k !== featured);
  const P = PILLARS[featured];

  // First use of a clip fetches it: only the featured one ships with a src.
  const warm = (k) => {
    const v = clips.current[k];
    if (v && !v.getAttribute("src") && v.dataset.src) {
      v.preload = "auto";
      v.src = v.dataset.src;
      v.load();
    }
  };

  // show(): the featured clip plays, the others pause.
  useEffect(() => {
    ORDER.forEach((k) => {
      const v = clips.current[k];
      if (!v) return;
      if (k === featured) {
        if (!v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src;
        v.play()?.catch?.(() => {});
      } else {
        v.pause();
      }
    });
  }, [featured]);

  // After first paint, pull the remaining clips down while the page is idle.
  useEffect(() => {
    const all = () => ORDER.forEach(warm);
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(all, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(all, 2500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Hero entrance: waits for fonts (500ms guard), plays after `delay`, then removes
  // its own classes so the page rests in its authored state.
  const startEntrance = (delay = 0) => {
    if (reducedMotion()) return;
    setAnim(true);
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          later(() => {
            setPlay(true);
            later(() => { setAnim(false); setPlay(false); setFromIntro(false); }, 2150);
          }, delay),
        ),
      );
    };
    document.fonts?.ready.then(go);
    later(go, 500);
  };

  useEffect(() => {
    if (phase === "hero") startEntrance(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Intro -> hero: the camera pulls back while the hero entrance plays over it.
  const enter = () => {
    if (phase !== "intro") return;
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* private mode: intro shows again next time */ }
    if (reducedMotion()) { setPhase("hero"); return; }
    setFromIntro(true);
    setPhase("enter");
    startEntrance(850);
    later(() => setPhase("hero"), 2100);
  };

  // Hero -> intro: the camera pushes back in and "What is Prava" fades up again.
  const backToIntro = (e) => {
    if (e && (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
    e?.preventDefault();
    if (phase !== "hero") return;
    setOpen(false);
    setAnim(false);
    setPlay(false);
    setFromIntro(false);
    setPhase("intro");
    later(() => document.querySelector(".intro-cta")?.focus({ preventScroll: true }), 60);
  };

  // Hero -> sign-in: dive into the Earth, fade to the night colour login opens on,
  // then navigate. Modified clicks (new tab, etc.) are left to the browser.
  const onStageClick = (e) => {
    const href = e.target.closest?.("a[href]")?.getAttribute("href") || "";
    if (!LEAVE_TO.test(href)) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (phase === "leave") return;
    setOpen(false);
    if (reducedMotion()) { window.location.href = href; return; }
    setPhase("leave");
    later(() => { window.location.href = href; }, 800);
  };

  // Back from login restores this page from the bfcache still in "leave" (black).
  useEffect(() => {
    const onShow = (e) => {
      if (!e.persisted) return;
      setPhase("hero");
      setAnim(false);
      setPlay(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Burger menu: closes on an outside click, Escape (focus returns) or a link click.
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (!linksRef.current?.contains(e.target) && !burgerRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") { setOpen(false); burgerRef.current?.focus(); }
    };
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const slot = (side, k) => (
    <button
      className={`planet planet-${side}`}
      type="button"
      data-slot={side}
      data-planet={k}
      aria-label={`Show ${PILLARS[k].name}`}
      onClick={() => setFeatured(k)}
      onPointerEnter={() => warm(k)}
      onFocus={() => warm(k)}
    >
      {ORDER.map((p) => (
        <img key={p} data-planet={p} alt="" src={PILLARS[p].cut} className={p === k ? "is-shown" : undefined} />
      ))}
    </button>
  );

  return (
    <div
      className={["se", "stage", `is-${phase}`, anim && "anim", play && "play", fromIntro && "from-intro"].filter(Boolean).join(" ")}
      onClick={onStageClick}
    >
      <style>{CSS}</style>

      <div className="sky" style={{ backgroundImage: `url(${P.still})` }}>
        {ORDER.map((k) => (
          <video
            key={k}
            ref={(v) => {
              clips.current[k] = v;
              if (v) { v.muted = true; v.defaultMuted = true; }
            }}
            data-planet={k}
            className={k === featured ? "is-active" : undefined}
            muted
            loop
            playsInline
            poster={PILLARS[k].still}
            aria-hidden="true"
            {...(k === "documents"
              ? { autoPlay: true, preload: "auto", src: PILLARS[k].clip }
              : { preload: "none", "data-src": PILLARS[k].clip })}
          />
        ))}
      </div>

      <div className="ui">
        <header className="navbar">
          <div className="navrow" data-open={open ? "true" : "false"}>
            <a className="logo" href="/" aria-label="prava, about" onClick={backToIntro}>prava<i>.</i></a>
            <nav className="links" id="site-nav" ref={linksRef} onClick={(e) => { if (e.target.closest("a")) setOpen(false); }}>
              {/* Desktop: these three sit in a centred glass pill; in the burger panel they flow as rows. */}
              <span className="links-mid">
                <a href="/" onClick={backToIntro}>About</a>
                <a href="/ca/login">For CAs</a>
                <a href="/privacy.html">Privacy</a>
              </span>
              <a className="signin" href="/login">Sign in</a>
              <a className="enroll" href="/login">Sign up</a>
            </nav>
            <button
              ref={burgerRef}
              className="burger"
              type="button"
              aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open}
              aria-controls="site-nav"
              onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
            >
              <span></span><span></span><span></span>
            </button>
          </div>
        </header>

        <div className="copy">
          <div className="col eyebrow"><span className="ent-mask"><span className="ent-line">{P.step}</span></span></div>
          <h1 className="col title"><span className="ent-mask"><span className="ent-line">{P.name}</span></span></h1>
          <div className="col rule"><span></span></div>
          <p className="col lede">{P.lede}</p>
          <ul className="col facts">
            {P.facts.map((f) => <li key={f}>{f}</li>)}
          </ul>
          <div className="col cta">
            {slot("l", left)}
            {slot("r", right)}
            <a href="/login">GET STARTED</a>
            <span className="label label-l">{PILLARS[left].name}</span>
            <span className="label label-r">{PILLARS[right].name}</span>
          </div>
        </div>
      </div>

      {(phase === "intro" || phase === "enter") && (
        <section className="intro" aria-label="What is Prava" onClick={enter}>
          <span className="intro-logo" aria-hidden="true">prava<i>.</i></span>
          <div className="intro-body">
            <p className="intro-eyebrow">WHAT IS PRAVA</p>
            <h1>Finance and tax, handled.</h1>
            <span className="intro-rule" aria-hidden="true" />
            <p className="intro-lede">
              An AI finance and tax platform for Indian businesses. Upload your documents, see your GST
              worked out, and have a real Chartered Accountant sign off before anything is filed.
            </p>
            <ul className="intro-pillars">
              {INTRO_PILLARS.map(([name, line]) => (
                <li key={name}><b>{name}</b><span>{line}</span></li>
              ))}
            </ul>
            <button type="button" className="intro-cta">EXPLORE PRAVA</button>
            <span className="intro-hint">or click anywhere</span>
          </div>
        </section>
      )}

      <div className="veil" aria-hidden="true" />
    </div>
  );
}

// The hero's stylesheet, scoped to .se instead of :root so nothing leaks past this page.
// html/body rules are safe here: the <style> unmounts with the page.
const CSS = `
.se, .se *, .se *::before, .se *::after{box-sizing:border-box;margin:0;padding:0}
.se{
  --font-serif:'Instrument Serif',Georgia,serif;
  --font-body:'Instrument Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
  --font-logo:'Poppins',sans-serif;
  --dw:1353;--dh:1163;--gutter:25;
  --u:max(min(.72px, calc(100vh / 700)), min(calc(100vw / 1353), calc(100vh / 1163)));
  --dh-px:calc(1163 * var(--u));
  --vshift:calc(max(0px, (100vh - var(--dh-px))) * .42);
  --ink:#ffffff;--cyan:#79dce8;
  --rule:rgba(255,255,255,.22);--btn-ink:#071227;
  --glass:rgba(9,21,42,.42);--glass-line:rgba(255,255,255,.13);
}
@supports (height:100dvh){
  .se{
    --u:max(min(.72px, calc(100dvh / 700)), min(calc(100vw / 1353), calc(100dvh / 1163)));
    --vshift:calc(max(0px, (100dvh - var(--dh-px))) * .42);
  }
}
html,body{height:100%}
body{background:#04101f;color:#fff;font-family:'Instrument Sans',system-ui,-apple-system,'Segoe UI',sans-serif;
  -webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;
  text-rendering:geometricPrecision;overflow:hidden}
.se{color:var(--ink);font-family:var(--font-body)}

/* clip, not just hidden: the side planets overhang the edge, and a hidden box can
   still be scrolled by focus, which slid the whole hero sideways on phones. */
.stage{position:fixed;inset:0;overflow:hidden;overflow:clip;isolation:isolate}
.sky{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center;background-repeat:no-repeat}
.ui{position:absolute;inset:0;z-index:3}

.sky video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .22s linear}
.sky video.is-active{opacity:1}
@media (prefers-reduced-motion:reduce){ .sky video{display:none} }

.planet{position:absolute;z-index:-1;padding:0;border:0;background:none;
  -webkit-appearance:none;appearance:none;line-height:0;cursor:pointer;
  pointer-events:auto;
  transition:transform .45s cubic-bezier(.22,1,.36,1)}
.planet img{display:none;width:100%;height:auto}
.planet img.is-shown{display:block}
.planet:hover{transform:scale(1.045)}
.planet:active{transform:scale(.99)}
.planet-l{width:calc(143 * var(--u));left:calc(-69.5 * var(--u));top:calc(-38.3 * var(--u))}
.planet-r{width:calc(143 * var(--u));right:calc(-64.7 * var(--u));top:calc(-40.6 * var(--u))}
@media (prefers-reduced-motion:reduce){
  .planet{transition:none} .planet:hover,.planet:active{transform:none} }

.copy{position:absolute;inset:0;transform:translateY(var(--vshift));pointer-events:none}
.copy a{pointer-events:auto}
.col{position:absolute;left:0;right:calc(var(--gutter) * var(--u));text-align:center}

/* Nav: wordmark left, the pages in a centred glass pill, account actions right.
   No rule underneath: the sky runs straight up to the top edge. */
.navbar{position:absolute;top:0;left:0;right:0;z-index:6;height:calc(96 * var(--u))}
.navrow{position:absolute;left:calc(32 * var(--u));right:calc(32 * var(--u));top:0;
  height:calc(96 * var(--u));display:flex;align-items:center;justify-content:space-between}
.logo{font-family:var(--font-logo);font-weight:600;font-size:calc(21 * var(--u));
  letter-spacing:calc(-0.2 * var(--u));line-height:1;color:#fff;text-decoration:none;white-space:nowrap}
.logo i{font-style:normal;color:#34d399}
.burger{display:none;position:relative;width:calc(46 * var(--u));height:calc(46 * var(--u));
  padding:0;border:0;background:none;cursor:pointer;flex-direction:column;
  align-items:center;justify-content:center;gap:calc(6 * var(--u));flex:none}
.burger span{display:block;width:calc(24 * var(--u));height:calc(2 * var(--u));
  border-radius:calc(2 * var(--u));background:#fff;
  transition:transform .28s cubic-bezier(.4,0,.2,1), opacity .18s linear}
.navrow[data-open="true"] .burger span:nth-child(1){transform:translateY(calc(8 * var(--u))) rotate(45deg)}
.navrow[data-open="true"] .burger span:nth-child(2){opacity:0}
.navrow[data-open="true"] .burger span:nth-child(3){transform:translateY(calc(-8 * var(--u))) rotate(-45deg)}
.links{display:flex;align-items:center;gap:calc(6 * var(--u))}
.links-mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;
  gap:calc(2 * var(--u));padding:calc(5 * var(--u));border-radius:calc(999 * var(--u));
  background:var(--glass);border:calc(1 * var(--u)) solid var(--glass-line);
  -webkit-backdrop-filter:blur(calc(16 * var(--u)));backdrop-filter:blur(calc(16 * var(--u)))}
.links a{display:flex;align-items:center;height:calc(40 * var(--u));padding:0 calc(18 * var(--u));
  border-radius:calc(999 * var(--u));font-size:calc(15.5 * var(--u));font-weight:500;line-height:1;
  color:rgba(255,255,255,.72);text-decoration:none;white-space:nowrap;
  transition:color .15s ease, background-color .15s ease}
.links a:hover{color:#fff}
.links-mid a:hover{background:rgba(255,255,255,.08)}
.links a.enroll{margin-left:calc(4 * var(--u));padding:0 calc(22 * var(--u));font-weight:600;color:var(--btn-ink);
  background:linear-gradient(180deg,#ffffff 0%,#d8ecfe 9%,#dceefe 72%,#f4f9ff 100%);
  box-shadow:0 calc(3 * var(--u)) calc(14 * var(--u)) rgba(255,255,255,.2),
             inset 0 0 0 calc(1.5 * var(--u)) rgba(255,255,255,.92)}
.links a.enroll:hover{color:var(--btn-ink);filter:brightness(1.04)}

/* Hero copy: one compact block that ends well above the Earth's limb (~660u),
   so the planet animation is never covered. */
.eyebrow{top:calc(150 * var(--u));font-size:calc(15 * var(--u));font-weight:600;line-height:1;
  letter-spacing:calc(6 * var(--u));text-indent:calc(6 * var(--u));color:rgba(255,255,255,.7)}
h1.title{top:calc(180 * var(--u));font-family:var(--font-serif);font-weight:400;
  font-size:calc(120 * var(--u));line-height:1;letter-spacing:calc(-1.5 * var(--u));color:#fff}
.rule{top:calc(318 * var(--u));height:calc(3 * var(--u));font-size:0;line-height:0}
.rule span{display:inline-block;vertical-align:top;width:calc(64 * var(--u));
  height:100%;border-radius:calc(1.5 * var(--u));background:var(--cyan)}
p.lede{top:calc(342 * var(--u));font-size:calc(19 * var(--u));font-weight:400;
  line-height:calc(28 * var(--u));color:rgba(255,255,255,.92)}
.facts{top:calc(386 * var(--u));list-style:none;display:flex;justify-content:center;align-items:center;
  font-size:calc(14.5 * var(--u));line-height:1;color:rgba(255,255,255,.6)}
.facts li{display:flex;align-items:center}
.facts li + li::before{content:"";width:calc(1 * var(--u));height:calc(13 * var(--u));
  background:rgba(255,255,255,.25);margin:0 calc(16 * var(--u))}

.cta{top:calc(440 * var(--u));height:calc(66 * var(--u));isolation:isolate}
.cta a,.intro-cta{display:inline-flex;align-items:center;justify-content:center;
  width:calc(216 * var(--u));height:calc(66 * var(--u));border-radius:calc(33 * var(--u));
  font-size:calc(15 * var(--u));font-weight:600;letter-spacing:calc(1.2 * var(--u));text-indent:calc(1.2 * var(--u));
  line-height:1;color:var(--btn-ink);text-decoration:none;padding-top:calc(1 * var(--u));
  background:linear-gradient(180deg,#ffffff 0%,#d6e8f8 4%,#d9ecfe 72%,#ffffff 100%);
  box-shadow:0 calc(10 * var(--u)) calc(18 * var(--u)) calc(-8 * var(--u)) rgba(255,255,255,.50),
             0 0 calc(26 * var(--u)) rgba(255,255,255,.18),
             inset 0 0 0 calc(2 * var(--u)) rgba(255,255,255,.9)}
.label{position:absolute;top:calc(33 * var(--u));font-family:var(--font-serif);text-transform:uppercase;
  font-weight:400;font-size:calc(19 * var(--u));letter-spacing:calc(4.6 * var(--u));
  line-height:1;color:#fff;white-space:nowrap}
.label.label-l{left:calc(111 * var(--u))}
.label.label-r{right:calc(104 * var(--u))}

.links a:focus-visible,.cta a:focus-visible,.logo:focus-visible,.intro-cta:focus-visible{
  outline:calc(2 * var(--u)) solid var(--cyan);outline-offset:calc(3 * var(--u))}
.planet:focus-visible{outline:calc(2 * var(--u)) solid var(--cyan);
  outline-offset:calc(6 * var(--u));border-radius:50%}

/* A) Nav collapse: the same links re-compose into a panel */
@media (max-width:1030px), (max-height:620px){
  .navrow{left:calc(25 * var(--u));right:calc(25 * var(--u))}
  .burger{display:flex}
  .links{position:absolute;top:calc(96 * var(--u));right:0;z-index:5;
    width:min(calc(324 * var(--u)), calc(100vw - 50 * var(--u)));
    flex-direction:column;align-items:stretch;gap:0;padding:calc(12 * var(--u));
    border-radius:calc(20 * var(--u));background:rgba(9,21,42,.84);
    -webkit-backdrop-filter:blur(calc(18 * var(--u)));backdrop-filter:blur(calc(18 * var(--u)));
    border:calc(1 * var(--u)) solid rgba(255,255,255,.14);
    box-shadow:0 calc(18 * var(--u)) calc(44 * var(--u)) rgba(2,8,20,.55);
    opacity:0;visibility:hidden;transform:translateY(calc(-10 * var(--u)));
    transition:opacity .24s ease, transform .28s cubic-bezier(.4,0,.2,1), visibility .28s}
  .navrow[data-open="true"] .links{opacity:1;visibility:visible;transform:none}
  .links-mid{display:contents}
  .links a{height:auto;justify-content:flex-start;padding:calc(14 * var(--u)) calc(16 * var(--u));
    font-size:calc(19 * var(--u));border-radius:calc(12 * var(--u));color:rgba(255,255,255,.85)}
  .links a.enroll{margin:calc(12 * var(--u)) 0 calc(2 * var(--u));height:calc(48 * var(--u));
    justify-content:center;font-size:calc(18 * var(--u))}
}

/* B) Tablet: re-proportioned, not stacked */
@media (min-width:580px) and (max-width:1030px) and (min-height:621px){
  .se{--gutter:0;
    --u:min(max(min(.85px, calc(100vh / 780)), min(calc(100vw / 900), calc(100vh / 1163))), 1.15px);
    --dh-px:calc(1120 * var(--u));
    --vshift:calc(max(0px, (100vh - var(--dh-px))) * .38)}
  @supports (height:100dvh){
    .se{--u:min(max(min(.85px, calc(100dvh / 780)), min(calc(100vw / 900), calc(100dvh / 1163))), 1.15px);
      --vshift:calc(max(0px, (100dvh - var(--dh-px))) * .38)}
  }
  p.lede{max-width:calc(620 * var(--u));margin-left:auto;margin-right:auto;text-wrap:pretty}
  .label.label-r{right:calc(116 * var(--u))}
}

/* C) Phone: below the nav the interface flows */
@media (max-width:579px), (max-height:620px){
  .se{--gutter:0;
    --u:max(min(.92px, calc(100vh / 620)), min(calc(100vw / 430), calc(100vh / 880)));
    --dh-px:calc(880 * var(--u));
    --vshift:calc(max(0px, (100vh - var(--dh-px))) * .34)}
  @supports (height:100dvh){
    .se{--u:max(min(.92px, calc(100dvh / 620)), min(calc(100vw / 430), calc(100dvh / 880)));
      --vshift:calc(max(0px, (100dvh - var(--dh-px))) * .34)}
  }
  .navbar{height:calc(76 * var(--u))}
  .navrow{left:calc(24 * var(--u));right:calc(24 * var(--u));height:calc(74 * var(--u))}
  .links{top:calc(84 * var(--u))}
  .copy{top:calc(76 * var(--u));display:flex;flex-direction:column;align-items:center;
    padding:calc(48 * var(--u)) calc(26 * var(--u)) 0}
  .col{position:static;width:100%;right:auto}
  .eyebrow{font-size:calc(13 * var(--u));letter-spacing:calc(5 * var(--u));text-indent:calc(5 * var(--u))}
  h1.title{font-size:calc(80 * var(--u));margin-top:calc(12 * var(--u))}
  .rule{margin-top:calc(18 * var(--u))}
  .rule span{width:calc(56 * var(--u))}
  p.lede{margin-top:calc(16 * var(--u));font-size:calc(16 * var(--u));
    line-height:calc(25 * var(--u));max-width:calc(380 * var(--u));text-wrap:balance}
  .facts{margin-top:calc(14 * var(--u));flex-wrap:wrap;gap:calc(8 * var(--u)) calc(14 * var(--u));
    font-size:calc(13 * var(--u));max-width:calc(360 * var(--u));margin-left:auto;margin-right:auto}
  .facts li + li::before{display:none}
  .cta{top:auto;margin-top:calc(28 * var(--u));height:calc(60 * var(--u));position:relative}
  .cta a{width:calc(190 * var(--u));height:calc(60 * var(--u));border-radius:calc(30 * var(--u))}
  .label{top:50%;transform:translateY(-50%);font-size:calc(16 * var(--u));
    letter-spacing:calc(4 * var(--u))}
  .label.label-l{left:calc(56 * var(--u))}
  .label.label-r{right:calc(60 * var(--u))}
  .planet-l{width:calc(89 * var(--u));left:calc(-44.5 * var(--u));top:calc(-17 * var(--u))}
  .planet-r{width:calc(89 * var(--u));right:calc(-44.5 * var(--u));top:calc(-18.3 * var(--u))}
}

/* E) Short */
@media (max-height:620px){
  .se{--u:max(min(.85px, calc(100vh / 470)), min(calc(100vw / 640), calc(100vh / 560)));
    --dh-px:calc(560 * var(--u));--vshift:0px}
  .copy{padding-top:calc(22 * var(--u))}
  h1.title{font-size:calc(64 * var(--u));margin-top:calc(8 * var(--u))}
  .rule{margin-top:calc(12 * var(--u))}
  p.lede{margin-top:calc(10 * var(--u))}
  .facts{margin-top:calc(10 * var(--u))}
  .cta{margin-top:calc(18 * var(--u))}
  .label{top:50%;transform:translateY(-50%);font-size:calc(15 * var(--u))}
  .label.label-l{left:calc(58 * var(--u))}
  .label.label-r{right:calc(58 * var(--u))}
}
@media (min-width:821px) and (max-height:660px){ .copy{transform:none} }

/* F) Narrow phone: declared last so it wins inside tier E */
@media (max-width:500px){
  .label{top:calc(100% + 30 * var(--u));transform:none;font-size:calc(15 * var(--u))}
  .label.label-l{left:calc(6 * var(--u))}
  .label.label-r{right:calc(6 * var(--u))}
}

@media (prefers-reduced-motion:reduce){ .links,.links a,.burger span{transition:none} }

/* Entrance: draw, reveal, rise, settle, fade */
@keyframes ent-reveal{from{transform:translateY(115%)}to{transform:translateY(0)}}
@keyframes ent-rise{from{opacity:0;transform:translateY(var(--rise,10px))}to{opacity:1;transform:none}}
@keyframes ent-settle{from{opacity:0;transform:translateY(var(--rise,8px)) scale(.965)}to{opacity:1;transform:none}}
@keyframes ent-draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes ent-fade{from{opacity:0}to{opacity:1}}

.anim{--e-expo:cubic-bezier(.16,1,.3,1);--e-quint:cubic-bezier(.22,1,.36,1);--e-slow:cubic-bezier(.4,0,.2,1)}
.ent-mask,.ent-line{display:block}
.anim .ent-mask{overflow:hidden;padding-top:.18em;margin-top:-.18em}
.anim .ent-line{transform:translateY(115%);will-change:transform}
.anim .rule span{transform:scaleX(0)}
.anim .logo,.anim .links-mid,.anim .links a,.anim .burger,.anim p.lede,.anim .facts,
.anim .label,.anim .cta a,.anim .sky{opacity:0}
.anim .sky{will-change:opacity}

.anim.play .sky{animation:ent-fade 1.6s var(--e-slow) .25s both}
.anim.play .logo{--rise:calc(8 * var(--u));animation:ent-rise .6s var(--e-quint) .2s both}
.anim.play .links-mid{animation:ent-fade .5s var(--e-quint) .22s both}
.anim.play .links a{--rise:calc(8 * var(--u));animation:ent-rise .55s var(--e-quint) both}
.anim.play .links-mid a:nth-child(1){animation-delay:.26s}
.anim.play .links-mid a:nth-child(2){animation-delay:.31s}
.anim.play .links-mid a:nth-child(3){animation-delay:.36s}
.anim.play .links a.signin{animation-delay:.41s}
.anim.play .links a.enroll,.anim.play .burger{--rise:calc(8 * var(--u));animation:ent-settle .6s var(--e-quint) .46s both}
.anim.play .eyebrow .ent-line{animation:ent-reveal .75s var(--e-expo) .3s both}
.anim.play h1.title .ent-line{animation:ent-reveal .95s var(--e-expo) .44s both}
.anim.play .rule span{animation:ent-draw .65s var(--e-expo) .78s both}
.anim.play p.lede{--rise:calc(12 * var(--u));animation:ent-rise .7s var(--e-quint) .86s both}
.anim.play .facts{--rise:calc(10 * var(--u));animation:ent-rise .7s var(--e-quint) .96s both}
.anim.play .label.label-l{--rise:calc(8 * var(--u));animation:ent-rise .6s var(--e-quint) 1.04s both}
.anim.play .label.label-r{--rise:calc(8 * var(--u));animation:ent-rise .6s var(--e-quint) 1.1s both}
.anim.play .cta a{--rise:calc(8 * var(--u));animation:ent-settle .7s var(--e-quint) 1.14s both}

/* ── Camera: the sky is the camera. Anchored at the bottom, where the Earth is. ── */
.sky{transform-origin:50% 100%;transition:transform 2.1s cubic-bezier(.62,.04,.22,1)}
.is-intro .sky{transform:scale(2.6)}
.is-intro .ui{visibility:hidden}

/* Intro -> hero: the hero entrance runs over the pull-back, and the sky is
   already showing, so it skips its own fade. The side planets drift in last. */
.from-intro.anim .sky{opacity:1}
.from-intro.anim.play .sky{animation:none}
.from-intro.anim .planet{opacity:0}
.from-intro.anim.play .planet{animation:ent-fade .9s var(--e-slow) .7s both}

/* ── Intro: what Prava is ── */
.intro{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;
  justify-content:center;padding:calc(96 * var(--u)) calc(32 * var(--u)) calc(56 * var(--u));
  text-align:center;cursor:pointer;
  background:radial-gradient(120% 90% at 50% 45%, rgba(4,16,31,.5), rgba(4,16,31,.9) 72%);
  transition:opacity .7s ease .15s}
.intro-logo{position:absolute;top:calc(37 * var(--u));left:calc(32 * var(--u));
  font-family:var(--font-logo);font-weight:600;font-size:calc(21 * var(--u));
  letter-spacing:calc(-0.2 * var(--u));line-height:1;color:#fff;transition:opacity .4s ease}
.intro-logo i{font-style:normal;color:#34d399}
.intro-body{display:flex;flex-direction:column;align-items:center;max-width:calc(860 * var(--u));
  transition:opacity .5s ease, transform .8s cubic-bezier(.4,0,.2,1)}
.intro-eyebrow{font-size:calc(15 * var(--u));font-weight:600;line-height:1;
  letter-spacing:calc(6 * var(--u));text-indent:calc(6 * var(--u));color:rgba(255,255,255,.7)}
.intro h1{margin-top:calc(24 * var(--u));font-family:var(--font-serif);font-weight:400;
  font-size:calc(96 * var(--u));line-height:1.02;letter-spacing:calc(-1 * var(--u));color:#fff;
  overflow-wrap:break-word;min-width:0}
.intro-rule{display:block;margin-top:calc(28 * var(--u));width:calc(64 * var(--u));
  height:calc(3 * var(--u));border-radius:calc(1.5 * var(--u));background:var(--cyan)}
.intro-lede{margin-top:calc(24 * var(--u));max-width:calc(600 * var(--u));
  font-size:calc(19 * var(--u));line-height:calc(29 * var(--u));color:rgba(255,255,255,.88);text-wrap:pretty}
.intro-pillars{list-style:none;width:100%;max-width:calc(800 * var(--u));margin-top:calc(40 * var(--u));
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.intro-pillars li{padding:0 calc(22 * var(--u))}
.intro-pillars li + li{border-left:calc(1 * var(--u)) solid var(--rule)}
.intro-pillars b{display:block;font-family:var(--font-serif);font-weight:400;text-transform:uppercase;
  font-size:calc(20 * var(--u));letter-spacing:calc(4 * var(--u));text-indent:calc(4 * var(--u));line-height:1;color:#fff}
.intro-pillars span{display:block;margin-top:calc(10 * var(--u));font-size:calc(14.5 * var(--u));
  line-height:calc(21 * var(--u));color:rgba(255,255,255,.62)}
.intro-cta{margin-top:calc(44 * var(--u));border:0;cursor:pointer;font-family:inherit}
.intro-hint{margin-top:calc(14 * var(--u));font-size:calc(13.5 * var(--u));line-height:1;color:rgba(255,255,255,.45)}

@keyframes intro-in{from{opacity:0}to{opacity:1}}
.is-intro .intro{animation:intro-in .9s ease .2s both}
.is-enter .intro{opacity:0;pointer-events:none}
.is-enter .intro-body{opacity:0;transform:translateY(calc(-18 * var(--u))) scale(.985)}
.is-enter .intro-logo{opacity:0}

@media (max-width:579px), (max-height:620px){
  .intro{padding:calc(92 * var(--u)) calc(24 * var(--u)) calc(32 * var(--u))}
  .intro-logo{top:calc(30 * var(--u));left:calc(24 * var(--u))}
  .intro-eyebrow{font-size:calc(13 * var(--u));letter-spacing:calc(5 * var(--u));text-indent:calc(5 * var(--u))}
  .intro h1{margin-top:calc(16 * var(--u));font-size:calc(52 * var(--u))}
  .intro-rule{margin-top:calc(18 * var(--u));width:calc(56 * var(--u))}
  .intro-lede{margin-top:calc(18 * var(--u));font-size:calc(16 * var(--u));line-height:calc(25 * var(--u))}
  .intro-pillars{margin-top:calc(26 * var(--u))}
  .intro-pillars li{padding:0 calc(6 * var(--u))}
  .intro-pillars b{font-size:calc(14 * var(--u));letter-spacing:calc(2.6 * var(--u));text-indent:calc(2.6 * var(--u))}
  .intro-pillars span{display:none}
  .intro-cta{margin-top:calc(30 * var(--u));width:calc(200 * var(--u));height:calc(60 * var(--u));border-radius:calc(30 * var(--u))}
}
@media (max-height:620px){
  .intro h1{font-size:calc(44 * var(--u))}
  .intro-lede{max-width:calc(560 * var(--u))}
  .intro-cta{margin-top:calc(20 * var(--u))}
}

/* ── Hero -> sign-in: dive into the Earth, then fade to the colour login opens on ── */
.veil{position:absolute;inset:0;z-index:8;background:#04101f;opacity:0;pointer-events:none}
.is-leave .veil{opacity:1;transition:opacity .45s ease .32s}
.is-leave .ui{opacity:0;transition:opacity .3s ease}
.is-leave .sky{transform:scale(1.5);transition:transform .85s cubic-bezier(.5,0,.75,0)}

@media (prefers-reduced-motion:reduce){
  .sky,.intro,.intro-body,.intro-logo,.veil,.is-leave .sky,.is-leave .veil{transition:none}
  .is-intro .intro{animation:none}
}
`;
