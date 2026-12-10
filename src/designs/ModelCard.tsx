import './modelcard.css';
import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import type { ReactNode, MouseEvent as ReactMouseEvent } from 'react';
import { GitHubCalendar } from 'react-github-calendar';
import { ArrowUpRight, ArrowRight, Copy, Check, Star, MessageCircle, CornerDownLeft, FileText } from 'lucide-react';
import NeuralField from './NeuralField';
import {
  type GitHubRepo, EMAIL, GITHUB_USER, NAV, TAGS, EXPERIENCE, STACK, EDUCATION, BENCHMARKS, FALLBACK_PROJECTS, pad, hash01,
} from '../data';

const BASE = import.meta.env.BASE_URL;
const YEAR = new Date().getFullYear();
const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─────────────────────────── Small pieces ─────────────────────────── */

function SectionHead({ index, cmd, title, sub, aside }: { index: number; cmd: string; title: ReactNode; sub?: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10 sm:mb-14">
      <div>
        <div className="font-mono text-xs text-fg-3 mb-4 flex items-center gap-2">
          <span className="text-acid">[{pad(index)}]</span>
          <span>{cmd}</span>
        </div>
        <h2 className="text-4xl sm:text-6xl font-semibold tracking-[-0.035em] leading-[0.95]">{title}</h2>
        {sub && <p className="mt-4 text-fg-2 max-w-xl">{sub}</p>}
      </div>
      {aside}
    </div>
  );
}

function Serif({ children, acid = false }: { children: ReactNode; acid?: boolean }) {
  return <span className={`font-serif italic font-normal tracking-[-0.01em] ${acid ? 'text-acid' : ''}`}>{children}</span>;
}

/**
 * Prompt + answer that type themselves out character by character.
 * Starts when the panel scrolls into view and replays each time you come back to it.
 */
function TypedPrompt({ prompt, answer }: { prompt: string; answer: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(REDUCED ? prompt.length : 0);
  const [a, setA] = useState(REDUCED ? answer.length : 0);
  const [run, setRun] = useState(0); // increments each time the panel enters view

  useEffect(() => {
    if (REDUCED) return;
    const el = ref.current;
    if (!el) return;
    let inView = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.6 && !inView) { inView = true; setRun((r) => r + 1); }
      else if (!e.isIntersecting && inView) { inView = false; setP(0); setA(0); }
    }, { threshold: [0, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (REDUCED || run === 0) return;
    let timer: ReturnType<typeof setTimeout>;
    let i = 0, j = 0;
    const typePrompt = () => {
      i += 1; setP(i);
      timer = i < prompt.length ? setTimeout(typePrompt, 55 + Math.random() * 50) : setTimeout(typeAnswer, 450);
    };
    const typeAnswer = () => {
      j += 1; setA(j);
      const ch = answer[j - 1];
      const pause = ch === '.' || ch === ',' ? 160 : 14 + Math.random() * 22;
      if (j < answer.length) timer = setTimeout(typeAnswer, pause);
    };
    timer = setTimeout(typePrompt, 350);
    return () => clearTimeout(timer);
  }, [run, prompt, answer]);

  const typingPrompt = p < prompt.length;
  const done = a >= answer.length;
  const cursor = (blink: boolean) => (
    <span className={`inline-block w-2 h-[1.05em] align-[-0.15em] ml-0.5 bg-acid ${blink ? 'caret' : ''}`} />
  );

  return (
    <div ref={ref} className="panel max-w-2xl">
      <div className="px-4 py-2.5 border-b border-line font-mono text-[12px] text-fg-3 flex items-center gap-2">
        <span className="text-acid">&gt;&gt;&gt;</span>
        <span>
          model.generate(<span className="text-hot">"{prompt.slice(0, p)}</span>
          {typingPrompt && <span className="inline-block w-[7px] h-[1.1em] align-[-0.2em] bg-fg-2 caret" />}
          {!typingPrompt && <span className="text-hot">"</span>})
        </span>
        <span className="ml-auto text-[10.5px]">{done ? 'finished · 0.4s' : a > 0 ? 'generating…' : typingPrompt && p > 0 ? 'typing…' : 'ready'}</span>
      </div>
      <p className="px-4 py-4 text-[17px] sm:text-lg leading-relaxed text-fg">
        <span className="sr-only">{answer}</span>
        <span className="relative block" aria-hidden>
          {/* invisible copy reserves the final height so nothing jumps while typing */}
          <span className="invisible">{answer}&nbsp;&nbsp;</span>
          <span className="absolute inset-0">
            {answer.slice(0, a)}
            {!typingPrompt && cursor(done || a === 0)}
          </span>
        </span>
      </p>
    </div>
  );
}

function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const idle = 'yolo · 2 objects · 14ms';

  const onMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--cx', `${x * 100}%`);
    el.style.setProperty('--cy', `${y * 100}%`);
    if (readoutRef.current) readoutRef.current.textContent = `x=${x.toFixed(3)} y=${y.toFixed(3)}`;
  };

  return (
    <figure className="w-full max-w-[420px]">
      <div className="panel ticks p-2">
        <div className="flex items-center justify-between font-mono text-[10.5px] text-fg-3 px-1 pb-2">
          <span>input.jpg · 1000×1000</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-acid" /> live</span>
        </div>
        <div
          ref={ref}
          className="portrait"
          onMouseMove={onMove}
          onMouseLeave={() => { if (readoutRef.current) readoutRef.current.textContent = idle; }}
        >
          <img src={`${BASE}robo.webp`} alt="Portrait of Abhishek Singh" width={1000} height={1000} />
          <div className="scanline" aria-hidden />
          <div className="crosshair-x" aria-hidden />
          <div className="crosshair-y" aria-hidden />
          <div className="bbox" aria-hidden>
            <span className="bbox-label">ml_engineer 0.98</span>
            <span className="bbox-corner tl" /><span className="bbox-corner tr" />
            <span className="bbox-corner bl" /><span className="bbox-corner br" />
          </div>
          <div className="bbox-2" aria-hidden><span>glasses 0.91</span></div>
          <span ref={readoutRef} className="readout" aria-hidden>{idle}</span>
        </div>
      </div>
    </figure>
  );
}

/** Decorative training curve that draws itself when the section enters view. */
function LossCurve() {
  const W = 400, H = 180, N = 70;
  const train: [number, number][] = [];
  const val: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    const base = 0.78 * Math.exp(-x * 4.2) + 0.1;
    train.push([x, base + (hash01('t' + i) - 0.5) * 0.05 * (1 - x * 0.6)]);
    val.push([x, base + 0.035 + x * 0.02 + (hash01('v' + i) - 0.5) * 0.035]);
  }
  const toPath = (pts: [number, number][]) =>
    pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * W).toFixed(1)},${((1 - y) * H).toFixed(1)}`).join(' ');
  const marks = [0.14, 0.38, 0.64, 0.9];

  return (
    <div className="panel ticks p-5 sm:p-6">
      <div className="flex items-center justify-between font-mono text-[11px] text-fg-3 mb-4">
        <span>run: arcap-reit/trainee · Aug 2025 → Jan 2026</span>
        <span className="hidden sm:flex items-center gap-4">
          <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-acid" /> train</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-hot" /> val</span>
        </span>
      </div>
      <svg viewBox={`-8 -8 ${W + 16} ${H + 30}`} className="w-full h-auto" aria-hidden>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={W} y1={g * H} y2={g * H} stroke="rgba(236,235,230,0.06)" strokeDasharray="2 4" />
        ))}
        <line x1={0} x2={W} y1={H} y2={H} stroke="rgba(236,235,230,0.2)" />
        <line x1={0} x2={0} y1={0} y2={H} stroke="rgba(236,235,230,0.2)" />
        {marks.map((m, i) => (
          <g key={m}>
            <line x1={m * W} x2={m * W} y1={0} y2={H} stroke="rgba(212,255,58,0.18)" strokeDasharray="3 3" />
            <text x={m * W + 4} y={12} fill="#d4ff3a" fontSize="10" fontFamily="Geist Mono, monospace">step {pad(i + 1)}</text>
          </g>
        ))}
        <path d={toPath(val)} pathLength={1} className="loss-path val" fill="none" stroke="#ff6a3d" strokeWidth="1.5" strokeOpacity="0.8" />
        <path d={toPath(train)} pathLength={1} className="loss-path" fill="none" stroke="#d4ff3a" strokeWidth="2" />
        <text x={0} y={H + 18} fill="#7f817b" fontSize="10" fontFamily="Geist Mono, monospace">epoch 0</text>
        <text x={W} y={H + 18} fill="#7f817b" fontSize="10" fontFamily="Geist Mono, monospace" textAnchor="end">deployed →</text>
      </svg>
    </div>
  );
}

/** Tech stack drawn as a dense neural network: each domain is a layer, each tool a unit. */
function ArchitectureGraph() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<string, HTMLElement>());
  const [geo, setGeo] = useState<{ w: number; h: number; pts: Record<string, { l: number; r: number; y: number }> }>({ w: 0, h: 0, pts: {} });
  const [focus, setFocus] = useState<string | null>(null);
  // Autoplay: a "forward pass" walks one unit per layer, lighting it up, then starts a new path.
  const [auto, setAuto] = useState<{ path: string[]; step: number }>({ path: [], step: 0 });
  const hovering = useRef(false);

  useEffect(() => {
    if (REDUCED) return;
    const randomPath = () => STACK.map((l, li) => `${li}:${l.tools[Math.floor(Math.random() * l.tools.length)]}`);
    let path = randomPath();
    let step = 0;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (wrapRef.current) io.observe(wrapRef.current);
    const iv = setInterval(() => {
      if (!visible || hovering.current) return;
      step += 1;
      if (step > STACK.length + 2) { path = randomPath(); step = 1; }
      setAuto({ path, step });
    }, 600);
    return () => { clearInterval(iv); io.disconnect(); };
  }, []);

  const autoNodes = new Set(focus ? [] : auto.path.slice(0, auto.step));
  const autoEdges = new Set<string>();
  if (!focus) for (let i = 0; i < Math.min(auto.step, auto.path.length) - 1; i++) autoEdges.add(`${auto.path[i]}-${auto.path[i + 1]}`);
  const shownPath = auto.path.slice(0, Math.min(auto.step, auto.path.length));

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wr = wrap.getBoundingClientRect();
    const pts: Record<string, { l: number; r: number; y: number }> = {};
    nodeRefs.current.forEach((el, key) => {
      const r = el.getBoundingClientRect();
      pts[key] = { l: r.left - wr.left, r: r.right - wr.left, y: r.top - wr.top + r.height / 2 };
    });
    setGeo({ w: wr.width, h: wr.height, pts });
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  const edges: { a: string; b: string; d: string }[] = [];
  for (let li = 0; li < STACK.length - 1; li++) {
    for (const ta of STACK[li].tools) {
      for (const tb of STACK[li + 1].tools) {
        const a = `${li}:${ta}`, b = `${li + 1}:${tb}`;
        const pa = geo.pts[a], pb = geo.pts[b];
        if (!pa || !pb) continue;
        const mx = (pa.r + pb.l) / 2;
        edges.push({ a, b, d: `M${pa.r},${pa.y} C${mx},${pa.y} ${mx},${pb.y} ${pb.l},${pb.y}` });
      }
    }
  }

  const isOn = (key: string) => {
    if (!focus) return autoNodes.has(key);
    if (key === focus) return true;
    const fl = Number(focus.split(':')[0]);
    const kl = Number(key.split(':')[0]);
    return Math.abs(fl - kl) === 1;
  };

  return (
    <div ref={wrapRef} className={`arch-graph relative ${focus ? 'has-focus' : ''}`}>
      <svg className="absolute inset-0 pointer-events-none hidden lg:block" width={geo.w} height={geo.h} aria-hidden>
        {edges.map((e) => (
          <path
            key={`${e.a}-${e.b}`}
            d={e.d}
            className={`arch-edge ${focus && (e.a === focus || e.b === focus) ? 'on' : ''} ${autoEdges.has(`${e.a}-${e.b}`) ? 'flow' : ''}`}
          />
        ))}
      </svg>
      {!REDUCED && (
        <div className="relative mb-8 font-mono text-[12px] text-fg-3 min-h-5 flex flex-wrap items-center gap-x-2" aria-hidden>
          <span className="text-acid">forward:</span>
          {focus ? (
            <span className="text-fg">{focus.split(':')[1]} <span className="text-fg-3">· inspecting connections</span></span>
          ) : (
            shownPath.map((k, i) => (
              <span key={k} className="flex items-center gap-2">
                {i > 0 && <span className="text-fg-3">→</span>}
                <span className={i === shownPath.length - 1 ? 'text-acid' : 'text-fg'}>{k.split(':')[1]}</span>
              </span>
            ))
          )}
        </div>
      )}
      <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-20">
        {STACK.map((layer, li) => (
          <div key={layer.domain}>
            <div className="font-mono text-[11px] text-fg-3">layer_{li} · {layer.short}</div>
            <h3 className="mt-1 text-lg font-medium leading-tight lg:min-h-[2.8rem]">{layer.domain}</h3>
            <div className="font-mono text-[11px] text-fg-3 mb-4">units={layer.tools.length}</div>
            <div className="flex flex-wrap lg:flex-col gap-2 lg:gap-2.5">
              {layer.tools.map((t) => {
                const key = `${li}:${t}`;
                return (
                  <span
                    key={t}
                    ref={(el) => { if (el) nodeRefs.current.set(key, el); else nodeRefs.current.delete(key); }}
                    className={`neuron lg:w-fit ${isOn(key) ? 'on' : ''}`}
                    onMouseEnter={() => { hovering.current = true; setFocus(key); }}
                    onMouseLeave={() => { hovering.current = false; setFocus(null); }}
                  >
                    {t}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const LANG_COLORS: Record<string, string> = {
  Python: '#d4ff3a',
  'Jupyter Notebook': '#ff6a3d',
  TypeScript: '#7cc4ff',
  JavaScript: '#7cc4ff',
  'C++': '#c9a0ff',
};
const LANG_CENTERS: Record<string, [number, number]> = {
  Python: [20, 22],
  'Jupyter Notebook': [50, 48],
  TypeScript: [16, 72],
  JavaScript: [16, 72],
  'C++': [70, 14],
};
const langColor = (l: string | null) => LANG_COLORS[l ?? ''] ?? '#a9aaa4';

const MAP_W = 100, MAP_H = 84, CHAR_W = 1.52;
const shortTitle = (t: string) => (t.length > 26 ? t.slice(0, 25) + '…' : t);

/** All repositories placed in a 2-D "latent space", clustered by language. Featured ones are highlighted. */
function EmbeddingMap({
  repos, featured, active, setActive,
}: {
  repos: GitHubRepo[];
  featured: Set<string | number>;
  active: string | number | null;
  setActive: (id: string | number | null) => void;
}) {
  const pts = repos.map((p) => {
    const c = LANG_CENTERS[p.language ?? ''] ?? [40 + hash01(p.language ?? 'x') * 30, 70];
    const label = shortTitle(p.title);
    return {
      p, label,
      w: label.length * CHAR_W + 3.5, // point + gap + label width, in map units
      x: c[0] + (hash01(p.title, 1) - 0.5) * 22,
      y: c[1] + (hash01(p.title, 2) - 0.5) * 20,
    };
  });
  // Relax: push apart any two labels whose boxes overlap, keep everything inside the frame.
  for (let it = 0; it < 160; it++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x - 1.5, b.x - 1.5);
        const dy = b.y - a.y;
        if (overlapX > 0 && Math.abs(dy) < 4.6) {
          const push = (4.6 - Math.abs(dy)) / 2 + 0.05;
          const s = dy === 0 ? (i % 2 ? 1 : -1) : Math.sign(dy);
          a.y -= push * s; b.y += push * s;
        }
      }
    }
    for (const q of pts) {
      q.x = Math.min(MAP_W - q.w - 1, Math.max(3, q.x));
      q.y = Math.min(MAP_H - 4, Math.max(5, q.y));
    }
  }
  const langs = Array.from(new Set(repos.map((p) => p.language ?? 'Other')));
  const noise = Array.from({ length: 80 }, (_, i) => [hash01('n' + i, 3) * MAP_W, hash01('n' + i, 4) * MAP_H]);

  return (
    <div className="panel ticks p-4 sm:p-5">
      <div className="flex items-center justify-between font-mono text-[11px] text-fg-3 mb-3">
        <span>umap(all_repos) · n={repos.length}</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 border border-acid" /> featured</span>
      </div>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="w-full h-auto" role="group" aria-label="Map of all repositories">
        {noise.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={0.35} fill="rgba(236,235,230,0.16)" />)}
        {[20, 40, 60, 80].map((x) => <line key={x} x1={x} x2={x} y1={0} y2={MAP_H} stroke="rgba(236,235,230,0.05)" strokeWidth={0.2} />)}
        {[21, 42, 63].map((y) => <line key={y} x1={0} x2={MAP_W} y1={y} y2={y} stroke="rgba(236,235,230,0.05)" strokeWidth={0.2} />)}
        {pts.map(({ p, x, y, label }) => {
          const on = active === p.id;
          const feat = featured.has(p.id);
          const col = langColor(p.language);
          return (
            <a
              key={p.id}
              href={p.html_url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${p.title} (${p.language ?? 'repository'})`}
              onMouseEnter={() => setActive(p.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(p.id)}
              onBlur={() => setActive(null)}
            >
              <rect x={x - 2} y={y - 2.4} width={label.length * CHAR_W + 5} height={4.8} fill="transparent" />
              {on && <rect x={x - 2.6} y={y - 2.6} width={5.2} height={5.2} fill="none" stroke={col} strokeWidth={0.3} />}
              {feat && !on && <circle cx={x} cy={y} r={2.1} fill="none" stroke={col} strokeWidth={0.22} strokeOpacity={0.7} />}
              <circle className="emb-point" cx={x} cy={y} r={on ? 1.5 : feat ? 1.15 : 0.85} fill={col} fillOpacity={feat || on ? 1 : 0.7} />
              <text
                x={x + 2.6}
                y={y + 0.85}
                fontSize={2.3}
                fill={on ? '#ecebe6' : feat ? 'rgba(236,235,230,0.78)' : 'rgba(236,235,230,0.42)'}
                fontFamily="Geist Mono, monospace"
                style={{ textTransform: 'capitalize' }}
              >
                {label}
              </text>
            </a>
          );
        })}
      </svg>
      <div className="mt-3 pt-3 border-t border-line min-h-[3.25rem] text-[13px] leading-snug line-clamp-2">
        {(() => {
          const r = repos.find((x) => x.id === active);
          if (!r) return <span className="font-mono text-[11px] text-fg-3">hover a point to inspect · click to open on GitHub</span>;
          return (
            <>
              <span className="font-medium capitalize text-fg">{r.title}</span>
              <span className="text-fg-2"> — {r.description || 'No description yet.'}</span>
            </>
          );
        })()}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-fg-3">
        {langs.map((l) => (
          <span key={l} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: langColor(l) }} />{l}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────── App ─────────────────────────────── */

export default function ModelCard() {
  const [projects, setProjects] = useState<GitHubRepo[]>([]);
  const [allRepos, setAllRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeProject, setActiveProject] = useState<string | number | null>(null);
  const [algoPlatform, setAlgoPlatform] = useState<'hackerrank' | 'leetcode'>('hackerrank');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const calendarScrollRef = useRef<HTMLDivElement>(null);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [formError, setFormError] = useState('');

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(EMAIL);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  useEffect(() => {
    const el = calendarScrollRef.current;
    if (!el) return;
    const toLatest = () => { if (el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth - el.clientWidth; };
    toLatest();
    const mo = new MutationObserver(toLatest);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  const validate = () => {
    if (!contactName.trim()) return setFormError('missing required field: name'), false;
    if (!contactEmail.trim()) return setFormError('missing required field: email'), false;
    if (!contactMessage.trim()) return setFormError('prompt is empty'), false;
    setFormError('');
    return true;
  };

  const handleEmailSubmit = () => {
    if (!validate()) return;
    const subject = `Portfolio enquiry from ${contactName} (${contactEmail})`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(contactMessage)}`;
  };

  const handleWhatsAppSubmit = () => {
    if (!validate()) return;
    const intro = `Hi Abhishek, I am ${contactName} (${contactEmail}) reaching out from your portfolio.`;
    window.open(`https://wa.me/918126684451?text=${encodeURIComponent(`${intro}\n\n${contactMessage}`)}`, '_blank');
  };

  const scrollToContact = (e?: ReactMouseEvent) => {
    e?.preventDefault();
    document.getElementById('contact')?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 700);
  };

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    const id = setTimeout(() => document.querySelectorAll('.reveal').forEach((el) => io.observe(el)), 50);
    return () => { clearTimeout(id); io.disconnect(); };
  }, [projects]);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`);
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error('GitHub API limit exceeded');

        // Everything you own goes on the map (minus the profile-README repo).
        const own = data.filter((r: any) => !r.fork && r.name.toLowerCase() !== GITHUB_USER.toLowerCase());
        const toRepo = (r: any): GitHubRepo => ({
          id: r.id,
          title: r.name.replace(/[-_]/g, ' '),
          html_url: r.html_url,
          language: r.language,
          stars: r.stargazers_count,
          description: r.description || '',
        });

        // The 6 most recently updated project repos get a full row with a README summary.
        const skip = new Set(['fastapi', 'portfolio']);
        const filtered = own.filter((r: any) => !skip.has(r.name.toLowerCase()));
        const repos = await Promise.all(
          filtered.slice(0, 6).map(async (repo: any) => {
            let readmeText = '';
            try {
              let r = await fetch(`https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/main/README.md`);
              if (!r.ok) r = await fetch(`https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/master/README.md`);
              if (r.ok) {
                const text = await r.text();
                const para = text.split('\n\n').find((p: string) => p.trim() && !/^(#|\[!|<|!\[)/.test(p.trim()));
                if (para) readmeText = para.replace(/[#*`_[\]]/g, '').replace(/\(https?:[^)]*\)/g, '').slice(0, 170).trim() + '…';
              }
            } catch { /* ignore README fetch errors */ }
            return {
              id: repo.id,
              title: repo.name.replace(/[-_]/g, ' '),
              html_url: repo.html_url,
              language: repo.language,
              stars: repo.stargazers_count,
              description: readmeText || repo.description || 'Open source machine learning codebase.',
            };
          })
        );
        const top = repos.length ? repos : FALLBACK_PROJECTS;
        const byId = new Map(top.map((r) => [r.id, r]));
        setProjects(top);
        setAllRepos(own.length ? own.map((r: any) => byId.get(r.id) ?? toRepo(r)) : top);
      } catch {
        setProjects(FALLBACK_PROJECTS);
        setAllRepos(FALLBACK_PROJECTS);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  const tickerItems = STACK.flatMap((s) => s.tools);
  const PIPELINE = ['raw data', 'cleaning', 'features', 'model', 'deploy'];

  return (
    <div className="min-h-screen text-fg">
      <div className="grain" aria-hidden />

      {/* ─────────── NAV ─────────── */}
      <header className="fixed top-0 inset-x-0 z-50 bg-bg/80 backdrop-blur-xl border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3 min-w-0">
            <img src={`${BASE}Logo.webp`} alt="" className="w-8 h-8 object-cover border border-line-2" width={32} height={32} />
            <span className="font-mono text-[13px] truncate">
              <span className="text-fg-3 hidden sm:inline">{GITHUB_USER} / </span><span className="font-medium">abhishek-singh</span>
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-1 font-mono text-[12px] text-fg-2" aria-label="Sections">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="px-3 py-1.5 hover:text-fg hover:bg-bg-3 transition-colors">
                {n.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[12px] px-3 py-2 border border-line-2 hover:border-fg-2 transition-colors"
            >
              {copiedEmail ? <Check size={13} className="text-acid" /> : <Copy size={13} />}
              {copiedEmail ? 'copied' : 'email'}
            </button>
            <a
              href="#contact"
              onClick={scrollToContact}
              className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium px-3.5 py-2 bg-acid text-bg hover:bg-fg transition-colors"
            >
              hire me <ArrowRight size={13} />
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ─────────── HERO ─────────── */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-28 sm:pt-36 pb-14">
          <div className="hero-glow" aria-hidden />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-7 min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-2 border border-acid/40 bg-acid/10 text-acid px-2.5 py-1">
                  <span className="relative flex w-1.5 h-1.5">
                    <span className="absolute inset-0 rounded-full bg-acid animate-ping opacity-70 motion-reduce:hidden" />
                    <span className="relative w-1.5 h-1.5 rounded-full bg-acid" />
                  </span>
                  open to full-time AI/ML roles
                </span>
                <span className="border border-line-2 text-fg-2 px-2.5 py-1">New Delhi, IN · remote / relocate</span>
              </div>

              <h1 className="mt-8 text-[clamp(3.4rem,10vw,8.25rem)] font-semibold leading-[0.88] tracking-[-0.055em]">
                Abhishek
                <br />
                <Serif acid>Singh</Serif>
              </h1>

              <div className="mt-8">
                <TypedPrompt
                  prompt="who are you?"
                  answer="I'm Abhishek, an AI Engineer & Data Scientist. I specialize in data cleaning & feature engineering, scalable system architecture design, and high-performance ML pipelines across healthcare and computer vision."
                />
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 font-mono text-[11px]">
                {TAGS.map((t) => (
                  <span key={t} className="px-2 py-1 bg-bg-3 border border-line text-fg-2"># {t}</span>
                ))}
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  onClick={scrollToContact}
                  className="group inline-flex items-center gap-2 bg-acid text-bg px-5 py-3 text-sm font-semibold hover:bg-fg transition-colors"
                >
                  Run inference <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </a>
                <a
                  href={`${BASE}resume.pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border border-line-2 px-5 py-3 text-sm font-medium hover:border-fg hover:bg-bg-3 transition-colors"
                >
                  <FileText size={15} /> resume.pdf
                </a>
                <div className="flex items-center gap-5 ml-1 font-mono text-[12px] text-fg-2">
                  <a href="https://www.linkedin.com/in/abhishek-singh-sd" target="_blank" rel="noreferrer" className="link-u hover:text-fg inline-flex items-center gap-1">
                    linkedin <ArrowUpRight size={13} />
                  </a>
                  <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer" className="link-u hover:text-fg inline-flex items-center gap-1">
                    github <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <Portrait />
            </div>
          </div>

          {/* model card metadata */}
          <dl className="relative mt-16 grid grid-cols-2 lg:grid-cols-4 border-t border-l border-line">
            {[
              ['current_role', 'Data Science Trainee', 'Arcap REIT'],
              ['fine_tuned_on', 'IIT Guwahati', 'Data Science & AI'],
              ['base_model', 'B.Tech CSE', 'JSS Academy, Noida'],
              ['eval', 'SQL 3★ Gold', 'HackerRank · 24/24'],
            ].map(([k, v, s]) => (
              <div key={k} className="border-r border-b border-line px-4 py-4 sm:px-5 sm:py-5 bg-bg/60">
                <dt className="font-mono text-[11px] text-fg-3">{k}</dt>
                <dd className="mt-1.5 text-[15px] sm:text-base font-medium">{v}</dd>
                <dd className="text-[13px] text-fg-2">{s}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ─────────── FORWARD PASS ─────────── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6" aria-label="Data to deployment pipeline">
          <div className="panel ticks relative">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-line font-mono text-[11px] text-fg-3">
              <span><span className="text-acid">pipeline</span>.forward(x)</span>
              <span className="hidden sm:inline">move your cursor over the network</span>
            </div>
            <div className="relative h-[220px] sm:h-[260px]">
              <NeuralField className="absolute inset-0 w-full h-full" />
              {PIPELINE.map((label, i) => (
                <span
                  key={label}
                  className="absolute bottom-3 -translate-x-1/2 font-mono text-[10px] sm:text-[11px] text-fg-3 whitespace-nowrap"
                  style={{ left: `${8 + (84 * i) / (PIPELINE.length - 1)}%` }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ─────────── TICKER ─────────── */}
        <div className="mt-20 border-y border-line py-4 marquee" aria-hidden>
          <div className="marquee-track font-mono text-[13px] text-fg-2">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0">
                {tickerItems.map((t) => (
                  <span key={`${dup}-${t}`} className="px-6 whitespace-nowrap">
                    <span className="text-acid mr-6">◆</span>{t}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24 sm:py-36 flex flex-col gap-32 sm:gap-44">
          {/* ─────────── TRAINING RUN (experience) ─────────── */}
          <section id="training" className="reveal scroll-mt-24">
            <SectionHead index={1} cmd="trainer.fit(experience)" title={<>Training <Serif>run</Serif></>} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28 flex flex-col gap-6">
                  <div>
                    <div className="font-mono text-xs text-fg-3">Aug 2025 → Jan 2026</div>
                    <h3 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight">Arcap REIT AI Solution</h3>
                    <div className="mt-3 inline-flex font-mono text-xs bg-acid text-bg px-2 py-1 font-medium">Data Scientist trainee</div>
                  </div>
                  <LossCurve />
                </div>
              </div>

              <ol className="lg:col-span-7 border-t border-line">
                {EXPERIENCE.map((item, i) => (
                  <li key={item.title} className="group grid grid-cols-[4.5rem_1fr] sm:grid-cols-[6rem_1fr] gap-3 py-8 border-b border-line">
                    <div className="font-mono text-xs pt-1.5">
                      <div className="text-acid">step {pad(i + 1)}</div>
                      <div className="text-fg-3 mt-1">{(i + 1) * 25}%</div>
                    </div>
                    <div>
                      <h4 className="text-xl sm:text-2xl font-medium tracking-tight group-hover:text-acid transition-colors">{item.title}</h4>
                      <p className="mt-2 text-fg-2 leading-relaxed">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ─────────── ARCHITECTURE (stack) ─────────── */}
          <section id="architecture" className="reveal scroll-mt-24">
            <SectionHead
              index={2}
              cmd="print(model.architecture)"
              title={<>Model <Serif>architecture</Serif></>}
              sub="My toolkit, wired as a dense network. Hover a unit to trace its connections."
            />
            <div className="panel ticks p-5 sm:p-8 lg:p-10">
              <ArchitectureGraph />
              <div className="mt-10 pt-5 border-t border-line font-mono text-[11px] text-fg-3 flex flex-wrap justify-between gap-2">
                <span>layers={STACK.length} · units={STACK.reduce((s, l) => s + l.tools.length, 0)} · activation=curiosity</span>
                <span>output → production ML systems</span>
              </div>
            </div>
          </section>

          {/* ─────────── EVALUATION ─────────── */}
          <section id="evaluation" className="reveal scroll-mt-24">
            <SectionHead
              index={3}
              cmd="evaluate(benchmarks)"
              title={<>Eval <Serif>results</Serif></>}
              aside={
                <div role="tablist" aria-label="Platform" className="flex font-mono text-xs border border-line-2 self-start sm:self-auto p-1 gap-1">
                  {(['hackerrank', 'leetcode'] as const).map((p) => (
                    <button
                      key={p}
                      role="tab"
                      aria-selected={algoPlatform === p}
                      type="button"
                      onClick={() => setAlgoPlatform(p)}
                      className={`px-3.5 py-1.5 transition-colors ${algoPlatform === p ? 'bg-fg text-bg' : 'text-fg-2 hover:text-fg'}`}
                    >
                      {p === 'hackerrank' ? 'HackerRank' : 'LeetCode'}
                    </button>
                  ))}
                </div>
              }
            />

            {algoPlatform === 'hackerrank' ? (
              <div className="panel ticks overflow-x-auto">
                <table className="w-full min-w-[680px] text-left">
                  <thead>
                    <tr className="font-mono text-[11px] text-fg-3 border-b border-line">
                      <th className="font-normal px-5 py-3">task</th>
                      <th className="font-normal px-5 py-3">benchmark</th>
                      <th className="font-normal px-5 py-3 w-[30%]">score</th>
                      <th className="font-normal px-5 py-3 text-right">source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BENCHMARKS.map((b) => (
                      <tr key={b.title} className="border-b border-line last:border-0 align-top hover:bg-bg-3/60 transition-colors">
                        <td className="px-5 py-6">
                          <div className="text-3xl font-semibold tracking-tight">{b.task}</div>
                          <div className="font-mono text-[11px] text-fg-3 mt-1 whitespace-nowrap">{b.domain}</div>
                        </td>
                        <td className="px-5 py-6 max-w-md">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{b.title}</span>
                            <span className="flex" aria-label={`${b.stars} of 3 stars`}>
                              {[0, 1, 2].map((s) => <Star key={s} size={12} className={s < b.stars ? 'text-acid fill-acid' : 'text-fg-3/40'} />)}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-fg-2 leading-relaxed">{b.body}</p>
                        </td>
                        <td className="px-5 py-6">
                          <div className="font-mono text-2xl text-acid">{b.score}</div>
                          <div className="mt-3 h-1.5 bg-bg-3 overflow-hidden">
                            <div className="bar-fill h-full bg-acid" style={{ ['--p' as string]: b.pct / 100 }} />
                          </div>
                          <div className="font-mono text-[11px] text-fg-3 mt-2">{b.scoreLabel}</div>
                        </td>
                        <td className="px-5 py-6 text-right">
                          <a href="https://www.hackerrank.com/profile/abhi28031" target="_blank" rel="noreferrer" className="link-u font-mono text-xs text-fg-2 hover:text-acid inline-flex items-center gap-1">
                            verify <ArrowUpRight size={13} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <a href="https://leetcode.com/u/abhi28031/" target="_blank" rel="noreferrer" className="block max-w-2xl mx-auto panel ticks p-2 hover:border-acid/50 transition-colors">
                <img
                  src="https://leetcard.jacoblin.cool/abhi28031?theme=dark&font=Geist&ext=activity&border=0&radius=0"
                  alt="LeetCode stats for @abhi28031"
                  className="w-full block"
                  width={600}
                  height={300}
                />
              </a>
            )}
          </section>

          {/* ─────────── PROJECTS ─────────── */}
          <section id="projects" className="reveal scroll-mt-24">
            <SectionHead
              index={4}
              cmd={`github.repos("${GITHUB_USER}")`}
              title={<>Latent <Serif>space</Serif></>}
              sub="Every repository, embedded and clustered by language. The six latest are featured on the right."
              aside={
                <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer" className="link-u font-mono text-xs text-fg-2 hover:text-fg inline-flex items-center gap-1 self-start sm:self-auto">
                  all repositories <ArrowUpRight size={13} />
                </a>
              }
            />

            {loading ? (
              <div className="font-mono text-sm text-fg-3 py-12">
                <span className="text-acid">●</span> fetching repositories<span className="caret">…</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
                <div className="lg:col-span-5">
                  <div className="lg:sticky lg:top-28">
                    <EmbeddingMap repos={allRepos} featured={new Set(projects.map((p) => p.id))} active={activeProject} setActive={setActiveProject} />
                  </div>
                </div>
                <ul className="lg:col-span-7 border-t border-line">
                  {projects.map((proj, i) => {
                    const on = activeProject === proj.id;
                    return (
                      <li key={proj.id} className="border-b border-line">
                        <a
                          href={proj.html_url}
                          target="_blank"
                          rel="noreferrer"
                          onMouseEnter={() => setActiveProject(proj.id)}
                          onMouseLeave={() => setActiveProject(null)}
                          onFocus={() => setActiveProject(proj.id)}
                          onBlur={() => setActiveProject(null)}
                          className={`grid grid-cols-[2.5rem_1fr_auto] gap-x-3 py-6 px-3 -mx-3 transition-colors ${on ? 'bg-bg-3' : ''}`}
                        >
                          <span className="font-mono text-xs text-fg-3 pt-1.5">{pad(i + 1)}</span>
                          <div className="min-w-0">
                            <h3 className={`text-2xl sm:text-[28px] font-medium tracking-tight capitalize leading-tight transition-colors ${on ? 'text-acid' : ''}`}>
                              {proj.title}
                            </h3>
                            <p className="mt-2 text-sm text-fg-2 leading-relaxed line-clamp-2">{proj.description}</p>
                            <div className="mt-3 flex items-center gap-4 font-mono text-[11px] text-fg-3">
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full" style={{ background: langColor(proj.language) }} />
                                {proj.language || 'Python'}
                              </span>
                              <span className="flex items-center gap-1"><Star size={11} /> {proj.stars ?? 0}</span>
                            </div>
                          </div>
                          <ArrowUpRight size={22} className={`mt-1 transition-transform ${on ? 'text-acid translate-x-0.5 -translate-y-0.5' : 'text-fg-3'}`} />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-16">
              <div className="flex items-center justify-between font-mono text-[11px] text-fg-3 mb-3">
                <span>commit activity · @{GITHUB_USER}</span>
                <span className="hidden sm:inline">last 365 days</span>
              </div>
              <div ref={calendarScrollRef} className="panel ticks overflow-x-auto p-5 sm:p-8">
                <div className="w-fit mx-auto">
                  <GitHubCalendar
                    username={GITHUB_USER}
                    colorScheme="dark"
                    labels={{ totalCount: '{{count}} contributions in the last year' }}
                    theme={{ dark: ['#15181c', '#3a4a12', '#6b8a1c', '#a3cf2a', '#d4ff3a'] }}
                    fontSize={12}
                    blockSize={11}
                    blockMargin={3}
                    blockRadius={1}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ─────────── TRAINING DATA (education) ─────────── */}
          <section id="data" className="reveal scroll-mt-24">
            <SectionHead index={5} cmd="load_dataset(education)" title={<>Training <Serif>data</Serif></>} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {EDUCATION.map((e) => (
                <article key={e.id} className="panel ticks p-6 sm:p-8 flex flex-col gap-5 hover:border-line-2 transition-colors">
                  <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-fg-3">
                    <span>dataset · {e.id}/{e.type.toLowerCase().replace(/\s+/g, '-')}</span>
                    <span className="text-fg shrink-0">{e.years}</span>
                  </div>
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">{e.school}</h3>
                    <div className="mt-2 text-acid font-medium">{e.program}</div>
                  </div>
                  <div className="mt-auto">
                    <div className="font-mono text-[11px] text-fg-3 mb-2">features ({e.focus.length})</div>
                    <div className="flex flex-wrap gap-1.5">
                      {e.focus.map((f) => (
                        <span key={f} className="font-mono text-[12px] px-2 py-1 bg-bg-3 border border-line text-fg-2">{f}</span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* ─────────── CONTACT ─────────── */}
        <section id="contact" className="relative border-t border-line scroll-mt-16 overflow-hidden">
          <div className="hero-glow contact-glow" aria-hidden />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-24 sm:py-36 reveal">
            <div className="text-center">
              <div className="font-mono text-xs text-fg-3 mb-5"><span className="text-acid">[06]</span> pipeline(&quot;text-generation&quot;)</div>
              <h2 className="text-[clamp(3rem,9vw,6.5rem)] font-semibold tracking-[-0.05em] leading-[0.9]">
                Let's build <Serif acid>together.</Serif>
              </h2>
              <p className="mt-6 text-fg-2 text-lg leading-relaxed max-w-2xl mx-auto">
                I'm actively open to full-time AI Engineering, Data Science, and Machine Learning systems roles. Whether you have an open role or a
                challenging problem, let's connect.
              </p>
            </div>

            <form
              className="prompt-box mt-12 panel transition-[border-color,box-shadow]"
              onSubmit={(e) => { e.preventDefault(); handleEmailSubmit(); }}
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-line">
                <label className="flex items-center gap-3 px-4 py-3 sm:border-r border-b sm:border-b-0 border-line">
                  <span className="font-mono text-[11px] text-fg-3 shrink-0">name=</span>
                  <input
                    id="name" type="text" autoComplete="name" value={contactName}
                    onChange={(e) => { setContactName(e.target.value); if (formError) setFormError(''); }}
                    placeholder="Alex Rivera" className="prompt-field"
                  />
                </label>
                <label className="flex items-center gap-3 px-4 py-3">
                  <span className="font-mono text-[11px] text-fg-3 shrink-0">email=</span>
                  <input
                    id="email" type="email" autoComplete="email" value={contactEmail}
                    onChange={(e) => { setContactEmail(e.target.value); if (formError) setFormError(''); }}
                    placeholder="alex@company.com" className="prompt-field"
                  />
                </label>
              </div>
              <label className="flex gap-3 px-4 pt-4">
                <span className="font-mono text-acid pt-0.5" aria-hidden>&gt;</span>
                <span className="sr-only">Message</span>
                <textarea
                  id="message" rows={4} value={contactMessage}
                  onChange={(e) => { setContactMessage(e.target.value); if (formError) setFormError(''); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleEmailSubmit(); }}
                  placeholder="Tell me about the role, project, or machine learning problem…"
                  className="prompt-field resize-none leading-relaxed"
                />
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 border-t border-line">
                <p role="alert" className="font-mono text-[11px] sm:mr-auto min-h-4">
                  {formError ? <span className="text-hot">error: {formError}</span> : <span className="text-fg-3">ctrl + ↵ to send</span>}
                </p>
                <button
                  type="button"
                  onClick={handleWhatsAppSubmit}
                  className="inline-flex items-center justify-center gap-2 border border-line-2 hover:border-fg px-4 py-2.5 text-sm font-medium transition-colors"
                >
                  <MessageCircle size={15} /> WhatsApp
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-acid text-bg hover:bg-fg px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  Send email <CornerDownLeft size={15} />
                </button>
              </div>
            </form>

            <dl className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-px bg-line border border-line font-mono text-[12px]">
              {[
                ['email', <button key="e" type="button" onClick={handleCopyEmail} className="inline-flex items-center gap-2 hover:text-acid transition-colors">{EMAIL} {copiedEmail ? <Check size={12} className="text-acid" /> : <Copy size={12} className="opacity-60" />}</button>],
                ['whatsapp', '+91 8126684451'],
                ['location', 'New Delhi, IN'],
              ].map(([k, v]) => (
                <div key={k as string} className="bg-bg px-4 py-3">
                  <dt className="text-fg-3 text-[11px]">{k}</dt>
                  <dd className="mt-1 break-all">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      {/* ─────────── FOOTER ─────────── */}
      <footer className="border-t border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 font-mono text-[11px] text-fg-3">
          <span>© {YEAR} Abhishek Singh · AI & Data Science Engineer</span>
          <nav className="flex flex-wrap justify-center gap-5" aria-label="Profiles">
            {[
              ['GitHub', `https://github.com/${GITHUB_USER}`],
              ['LinkedIn', 'https://www.linkedin.com/in/abhishek-singh-sd'],
              ['HackerRank', 'https://www.hackerrank.com/profile/abhi28031'],
              ['LeetCode', 'https://leetcode.com/u/abhi28031/'],
            ].map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className="link-u hover:text-fg">{label}</a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
