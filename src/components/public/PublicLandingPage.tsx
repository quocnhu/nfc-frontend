"use client";

import React, { useState } from "react";

export interface LandingField {
  id: string;
  title?: string | null;
  value: string;
  type?: string;
  url?: string | null;
}

interface Props {
  name: string;
  role?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  fields: LandingField[];
  onClose: () => void;
}

const MODULE_LABELS: Record<string, string> = {
  text: "Text",
  list: "List",
  tags: "Tags",
  quote: "Quote",
  link: "Link",
};

function formatRole(role?: string | null): string {
  if (!role) return "NFC Profile";
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function safeHref(value?: string | null): string | undefined {
  const raw = (value ?? "").trim();
  if (!raw) return undefined;
  if (/^(https?:\/\/|mailto:|tel:|whatsapp:|wa:)/i.test(raw)) return raw;
  if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s]*)?$/i.test(raw)) return `https://${raw}`;
  return undefined;
}

const CSS = `
.plp{--bg:#f7f5ff;--surface:rgba(255,255,255,.78);--solid:#fff;--ink:#1c1b2e;--muted:#66647f;--line:rgba(28,27,46,.09);--a1:#7c5cff;--a2:#ff6b9a;--a3:#ffb86b;--grad:linear-gradient(120deg,var(--a1),var(--a2));--shadow:0 18px 50px rgba(60,40,140,.13);--serif:"Fraunces",Georgia,serif;--sans:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;position:fixed;inset:0;z-index:2147482990;overflow-y:auto;background:var(--bg);color:var(--ink);font-family:var(--sans);line-height:1.65}
.plp[data-theme="dark"]{--bg:#0e0f1a;--surface:rgba(30,30,52,.72);--solid:#1a1b2f;--ink:#f1f0ff;--muted:#a09fc0;--line:rgba(255,255,255,.1);--shadow:0 18px 50px rgba(0,0,0,.45)}
.plp *{box-sizing:border-box}
.plp::before,.plp::after{content:"";position:fixed;z-index:-1;width:520px;height:520px;border-radius:50%;filter:blur(110px);opacity:.35;pointer-events:none}
.plp::before{background:var(--a1);top:-180px;left:-160px}
.plp::after{background:var(--a2);bottom:-200px;right:-160px;opacity:.25}
.plp a{color:inherit}
.plp-wrap{max-width:1080px;margin:0 auto;padding:0 22px}
.plp-nav{position:sticky;top:0;z-index:20;padding-top:env(safe-area-inset-top,0px);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);background:color-mix(in srgb,var(--bg) 70%,transparent);border-bottom:1px solid var(--line)}
.plp-nav .plp-wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:12px}
.plp-brand{font-family:var(--serif);font-weight:700;font-size:1.2rem;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.plp-nav-r{display:flex;align-items:center;gap:8px;flex-shrink:0}
.plp-nav-r a.pill{text-decoration:none;font-weight:500;font-size:.92rem;padding:8px 14px;border-radius:99px;color:var(--muted)}
.plp-nav-r a.pill:hover{color:var(--ink);background:var(--surface)}
.plp-icon-btn{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:17px;cursor:pointer}
.plp-hero{max-width:1000px;padding:90px 0 30px;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(240px,.8fr);gap:34px;align-items:center}
.plp-eyebrow{display:inline-flex;gap:8px;align-items:center;padding:6px 14px;border-radius:99px;background:var(--surface);border:1px solid var(--line);font-size:.85rem;font-weight:700}
.plp-eyebrow::before{content:"";width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 0 4px rgba(52,211,153,.25)}
.plp h1{font-family:var(--serif);font-size:clamp(2.8rem,8vw,5.2rem);line-height:1;margin:20px 0 10px;letter-spacing:-.03em}
.plp-role{font-family:var(--serif);font-style:italic;font-size:clamp(1.3rem,3vw,1.8rem);margin:0 0 18px;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;width:fit-content;max-width:100%}
.plp-bio{font-size:1.1rem;color:var(--muted);max-width:54ch;margin:0}
.plp-btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.plp-btn{display:inline-flex;align-items:center;gap:8px;padding:14px 24px;border-radius:99px;border:0;background:var(--grad);color:#fff;font:700 1rem var(--sans);text-decoration:none;cursor:pointer;box-shadow:0 10px 26px rgba(124,92,255,.35);transition:transform .15s,box-shadow .15s}
.plp-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(124,92,255,.45)}
.plp-btn.ghost{background:var(--surface);color:var(--ink);border:1px solid var(--line);box-shadow:none}
.plp-photo-wrap{position:relative;justify-self:center;width:min(340px,80vw)}
.plp-photo-wrap::before{content:"";position:absolute;inset:-16px;border-radius:46% 54% 50% 50%/55% 45% 55% 45%;background:var(--grad);opacity:.9;transform:rotate(-6deg)}
.plp-photo{position:relative;width:100%;aspect-ratio:4/5;border-radius:40% 40% 28px 28px/32% 32% 28px 28px;overflow:hidden;background:var(--solid);border:6px solid var(--solid);box-shadow:var(--shadow);display:grid;place-items:center}
.plp-photo img{width:100%;height:100%;object-fit:cover;display:block}
.plp-photo .ini{font-family:var(--serif);font-size:5.5rem;font-weight:700;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.plp-float{position:absolute;padding:9px 14px;border-radius:16px;background:var(--solid);box-shadow:var(--shadow);font-weight:700;font-size:.88rem;animation:bob 5s ease-in-out infinite}
.plp-float.f1{left:-22px;top:22%}.plp-float.f2{right:-18px;bottom:16%;animation-delay:-2.4s}
@keyframes bob{50%{transform:translateY(-9px)}}
.plp-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:30px 0 10px}
.plp-stat{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:20px;text-align:center;backdrop-filter:blur(10px)}
.plp-stat b{display:block;font-family:var(--serif);font-size:2.1rem;line-height:1.1;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.plp-stat span{color:var(--muted);font-size:.92rem}
.plp-section{padding:64px 0 20px}
.plp h2{font-family:var(--serif);font-size:clamp(1.9rem,4.5vw,2.7rem);margin:0 0 6px;letter-spacing:-.02em}
.plp-sub{color:var(--muted);margin:0 0 30px}
.plp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}
.plp-card{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:24px;padding:26px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:var(--shadow);animation:rise .4s ease-out;transition:transform .2s}
.plp-card:hover{transform:translateY(-4px)}
.plp-card.wide{grid-column:span 2}
.plp-card .kind{display:inline-block;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--a1);margin-bottom:8px}
.plp-card h3{font-family:var(--serif);font-size:1.4rem;line-height:1.2;margin:0 0 10px}
.plp-card p,.plp-card li{color:var(--muted);margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.plp-card ul{margin:0;padding-left:20px;display:grid;gap:6px}
.plp-card li::marker{color:var(--a2)}
.plp-tags{display:flex;flex-wrap:wrap;gap:8px}
.plp-tags span{padding:6px 13px;border-radius:99px;font-size:.88rem;font-weight:500;background:color-mix(in srgb,var(--a1) 14%,transparent)}
.plp blockquote{margin:0;font-family:var(--serif);font-style:italic;font-size:1.35rem;line-height:1.4;overflow-wrap:anywhere}
.plp blockquote::before{content:"\\201C";display:block;font-size:3.2rem;line-height:.6;color:var(--a2)}
.plp-card .plp-btn{margin-top:14px;padding:11px 20px;font-size:.95rem}
@keyframes rise{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
.plp-empty{grid-column:1/-1;text-align:center;padding:36px;color:var(--muted);border:2px dashed var(--line);border-radius:24px}
.plp-footer{text-align:center;color:var(--muted);font-size:.9rem;padding:50px 0 40px}
@media(max-width:860px){.plp-hero{padding-top:48px;grid-template-columns:1fr}.plp-nav-r a.pill{display:none}.plp-grid>.plp-card.wide{grid-column:auto}}
@media(prefers-reduced-motion:reduce){.plp *{animation:none!important;transition:none!important}.plp{scroll-behavior:auto}}
`;

export default function PublicLandingPage({
  name,
  role,
  bio,
  avatarUrl,
  fields,
  onClose,
}: Props) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const shownName = name || "Your Name";
  const shownRole = formatRole(role);
  const shownBio = bio?.trim();
  const moduleCount = fields.length;

  const renderModule = (field: LandingField) => {
    const type = field.type || "text";
    const wide = type === "quote" || type === "tags";

    return (
      <article className={`plp-card${wide ? " wide" : ""}`} key={field.id}>
        <span className="kind">{MODULE_LABELS[type] || MODULE_LABELS.text}</span>
        {field.title ? <h3>{field.title}</h3> : null}

        {type === "list" ? (
          <ul>
            {field.value
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line, index) => (
                <li key={`${field.id}-${index}`}>{line}</li>
              ))}
          </ul>
        ) : type === "tags" ? (
          <div className="plp-tags">
            {field.value
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
              .map((tag, index) => (
                <span key={`${field.id}-${index}`}>{tag}</span>
              ))}
          </div>
        ) : type === "quote" ? (
          <blockquote>{field.value}</blockquote>
        ) : type === "link" ? (
          <a
            className="plp-btn"
            href={safeHref(field.url) || "#"}
            target="_blank"
            rel="noopener noreferrer"
          >
            {field.value} →
          </a>
        ) : (
          <p>{field.value}</p>
        )}
      </article>
    );
  };

  return (
    <div className="plp" data-theme={theme}>
      <style>{CSS}</style>
      <header className="plp-nav">
        <div className="plp-wrap">
          <a className="plp-brand" href="#plp-top">
            {shownName}
          </a>
          <div className="plp-nav-r">
            <a className="pill" href="#plp-modules">
              Highlights
            </a>
            <button
              type="button"
              className="plp-icon-btn"
              aria-label="Toggle dark mode"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            >
              {theme === "light" ? "☾" : "☀"}
            </button>
            <button type="button" className="plp-icon-btn" aria-label="Close landing page" onClick={onClose}>
              ×
            </button>
          </div>
        </div>
      </header>

      <main className="plp-wrap" id="plp-top">
        <div className="plp-hero">
          <div>
            <span className="plp-eyebrow">Available for new projects</span>
            <h1>{shownName}</h1>
            <p className="plp-role">{shownRole}</p>
            <p className="plp-bio">
              {shownBio || "Welcome to my landing page. Scan the NFC card or share this page to connect with me."}
            </p>
            <div className="plp-btns">
              <a className="plp-btn" href="#plp-modules">
                Explore highlights
              </a>
              <button type="button" className="plp-btn ghost" onClick={onClose}>
                Back to NFC card
              </button>
            </div>
          </div>

          <div className="plp-photo-wrap">
            <div className="plp-photo">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt={shownName} />
              ) : (
                <span className="ini">{shownName.slice(0, 1).toUpperCase()}</span>
              )}
            </div>
            <span className="plp-float f1">Hello!</span>
            <span className="plp-float f2">Let&apos;s connect</span>
          </div>
        </div>

        <div className="plp-stats">
          <div className="plp-stat">
            <b>{moduleCount}</b>
            <span>Modules</span>
          </div>
          <div className="plp-stat">
            <b>∞</b>
            <span>Ideas shared</span>
          </div>
          <div className="plp-stat">
            <b>1</b>
            <span>Tap to connect</span>
          </div>
        </div>

        <section className="plp-section" id="plp-modules">
          <h2>Highlights</h2>
          <p className="plp-sub">A real landing page built from the modules {shownName} added.</p>
          <div className="plp-grid">
            {moduleCount ? (
              fields.map(renderModule)
            ) : (
              <div className="plp-empty">No modules yet. Add title/content modules from the Sharing page.</div>
            )}
          </div>
        </section>
      </main>

      <footer className="plp-footer">
        Made with care · {shownName} · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
