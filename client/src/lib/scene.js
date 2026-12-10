// The Earth clip the landing hero opens on and the login pages continue.
// Served from our own origin, re-encoded to ~0.4 MB with a 1s crossfade so the
// loop has no visible seam; the poster paints while it downloads.
export const EARTH_CLIP = "/scene/earth-loop.mp4";
export const EARTH_POSTER = "/scene/earth-poster.jpg";

// Sign-in pages (business and CA) share this scene and their form styling, scoped to .lg.
// The landing page dives into the Earth and fades to #04101f before navigating
// here, so login opens on that colour, framed on the same close-up of the Earth.
// At ~0.4 MB the clip is cheap enough for phones too; only reduced motion and
// Save-Data fall back to the CSS limb glow.
export const wantsSceneVideo = () => {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  return !navigator.connection?.saveData;
};

export const SCENE_CSS = `
.lg{font-family:'Instrument Sans',system-ui,-apple-system,'Segoe UI',sans-serif}
.lg-sky{position:fixed;inset:0;z-index:0;overflow:hidden;background:
  radial-gradient(150% 75% at 50% 132%, #0d3b66 0 49%, rgba(121,220,232,.55) 50.3%, rgba(46,120,200,.22) 53.5%, transparent 63%),
  radial-gradient(90% 60% at 50% 0%, rgba(30,70,140,.25), transparent 70%),
  #04101f}
.lg-sky img.lg-poster{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.32);transform-origin:50% 100%}
.lg-sky video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  transform-origin:50% 100%;opacity:0;transition:opacity .9s ease;
  animation:lg-settle 3.2s cubic-bezier(.22,1,.36,1) both}
.lg-sky video.on{opacity:1}
@keyframes lg-settle{from{transform:scale(1.5)}to{transform:scale(1.32)}}
.lg-shade{position:fixed;inset:0;z-index:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(4,16,31,.72) 0%,rgba(4,16,31,.38) 40%,rgba(4,16,31,.55) 72%,rgba(4,16,31,.88) 100%)}
.lg-veil{position:fixed;inset:0;z-index:50;background:#04101f;pointer-events:none;animation:lg-unveil .7s ease .05s both}
@keyframes lg-unveil{from{opacity:1}to{opacity:0;visibility:hidden}}

.lg-title{font-family:'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.01em}
.lg input:not([type=checkbox]):not([type=radio]){background-color:rgba(4,16,31,.55);
  border-color:rgba(255,255,255,.14);border-radius:14px;color:#fff}
.lg input:not([maxlength="6"]):not([type=checkbox]):not([type=radio]){font-family:inherit;font-size:15px}
.lg input::placeholder{color:rgba(255,255,255,.38)}
.lg input:focus-visible{border-color:rgba(121,220,232,.65);box-shadow:0 0 0 3px rgba(121,220,232,.16);outline:none}
.lg button[type=submit]{border-radius:9999px;height:48px;font-weight:700;font-size:14px;letter-spacing:.01em;color:#071227;
  background:linear-gradient(180deg,#ffffff 0%,#d6e8f8 4%,#d9ecfe 72%,#ffffff 100%);
  box-shadow:0 8px 16px -8px rgba(255,255,255,.5),0 0 22px rgba(255,255,255,.14),inset 0 0 0 1.5px rgba(255,255,255,.9);
  transition:transform .15s ease,filter .15s ease}
.lg button[type=submit]:hover:not(:disabled){filter:brightness(1.04)}
.lg button[type=submit]:active:not(:disabled){transform:scale(.99)}
.lg button[type=submit]:focus-visible{outline:2px solid #79dce8;outline-offset:3px}
/* iOS zooms into inputs under 16px */
@media (max-width:640px){ .lg input:not([maxlength="6"]):not([type=checkbox]):not([type=radio]){font-size:16px} }
@media (prefers-reduced-motion:reduce){ .lg-veil{display:none} .lg-sky video{animation:none;transition:none} }
`;
