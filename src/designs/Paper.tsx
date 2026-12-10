import 'computer-modern/cmu-serif.css';
import 'computer-modern/cmu-typewriter-text.css';
import './paper.css';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode, MouseEvent as ReactMouseEvent } from 'react';
import { GitHubCalendar } from 'react-github-calendar';
import { Download, Quote, Mail, ChevronDown, Copy, Check } from 'lucide-react';
import { type GitHubRepo, EMAIL, GITHUB_USER, EXPERIENCE, STACK, EDUCATION, BENCHMARKS, hash01 } from '../data';
import { useRepos } from '../useRepos';

const BASE = import.meta.env.BASE_URL;
const YEAR = new Date().getFullYear();
const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOTAL_PAGES = 6;
const SITE_URL = 'https://abhi20o1.github.io/Portfolio/';

const REFS = [
  { id: 1, key: 'github', text: <>A. Singh. <i>Public repositories.</i> GitHub, {YEAR}.</>, url: `https://github.com/${GITHUB_USER}`, tip: 'GitHub — all public repositories' },
  { id: 2, key: 'linkedin', text: <>A. Singh. <i>Professional profile.</i> LinkedIn, {YEAR}.</>, url: 'https://www.linkedin.com/in/abhishek-singh-sd', tip: 'LinkedIn profile' },
  { id: 3, key: 'hackerrank', text: <>A. Singh. <i>SQL (3★ Gold) and C++ (1★) badges.</i> HackerRank, {YEAR}.</>, url: 'https://www.hackerrank.com/profile/abhi28031', tip: 'HackerRank profile — SQL 3★ Gold, C++ 1★' },
  { id: 4, key: 'leetcode', text: <>A. Singh. <i>Problem-solving record.</i> LeetCode, {YEAR}.</>, url: 'https://leetcode.com/u/abhi28031/', tip: 'LeetCode profile' },
  { id: 5, key: 'resume', text: <>A. Singh. <i>Curriculum vitæ.</i> PDF, {YEAR}.</>, url: `${BASE}resume.pdf`, tip: 'Résumé (PDF)' },
];

const SECTIONS = [
  { id: 'introduction', n: '1', label: 'Introduction', page: 1 },
  { id: 'experience', n: '2', label: 'Experience', page: 2 },
  { id: 'method', n: '3', label: 'Method (technical stack)', page: 3 },
  { id: 'experiments', n: '4', label: 'Experiments (projects)', page: 4 },
  { id: 'results', n: '5', label: 'Results (benchmarks)', page: 5 },
  { id: 'training-data', n: '6', label: 'Training data (education)', page: 5 },
  { id: 'conclusion', n: '7', label: 'Conclusion & contact', page: 6 },
  { id: 'references', n: '', label: 'References', page: 6 },
];

const BIBTEX = `@misc{singh${YEAR},
  title  = {Abhishek Singh: AI Engineer \\& Data Scientist},
  author = {Singh, Abhishek},
  year   = {${YEAR}},
  note   = {Open to full-time AI/ML roles},
  email  = {${EMAIL}},
  url    = {${SITE_URL}}
}`;

/* ───────────────────────────── helpers ───────────────────────────── */

function Cite({ n }: { n: number }) {
  const ref = REFS.find((r) => r.id === n)!;
  return <a href={`#ref-${n}`} className="pp-cite" data-tip={ref.tip}>[{n}]</a>;
}

function H1({ id, n, children }: { id: string; n?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="pp-h1 scroll-mt-20">
      {n && <span>{n}</span>}
      <span>{children}</span>
    </h2>
  );
}
function H2({ n, children }: { n: string; children: ReactNode }) {
  return <h3 className="pp-h2"><span>{n}</span><span>{children}</span></h3>;
}

function Note({ children }: { children: ReactNode }) {
  return <aside className="pp-note">{children}</aside>;
}

function Page({ n, children, stamp = false }: { n: number; children: ReactNode; stamp?: boolean }) {
  return (
    <article data-page={n} className="pp-page mx-auto w-full max-w-[1060px] px-5 sm:px-14 xl:px-20 pt-8 sm:pt-12 pb-8">
      {stamp && <div className="pp-stamp hidden lg:block">abhi:2612.20011v1 [cs.LG] 11 Dec {YEAR}</div>}
      {n > 1 && (
        <div className="pp-running mb-8">
          <span>A. Singh</span>
          <span className="hidden sm:inline">AI Engineer &amp; Data Scientist — Portfolio Preprint</span>
        </div>
      )}
      {children}
      <div className="pp-folio mt-12">{n}</div>
    </article>
  );
}

/** Calls back once with `true` when the element is ≥ threshold visible, and `false` when it fully leaves. */
function useVisibility<T extends Element>(onChange: (v: boolean) => void, threshold = 0.4) {
  const ref = useRef<T>(null);
  const cb = useRef(onChange);
  useEffect(() => { cb.current = onChange; });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inView = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= threshold && !inView) { inView = true; cb.current(true); }
      else if (!e.isIntersecting && inView) { inView = false; cb.current(false); }
    }, { threshold: [0, threshold] });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return ref;
}

/* ───────────────────────────── Abstract (types itself) ───────────────────────────── */

const ABSTRACT =
  "I'm Abhishek, an AI Engineer & Data Scientist. I specialize in data cleaning & feature engineering, scalable system architecture design, and high-performance ML pipelines across healthcare and computer vision. This document presents my experience, the methods and tools I rely on, a set of open-source experiments, and benchmark results. I am currently available for full-time AI/ML roles.";

function TypedAbstract() {
  const [n, setN] = useState(REDUCED ? ABSTRACT.length : 0);
  const [run, setRun] = useState(0);
  const ref = useVisibility<HTMLDivElement>((v) => {
    if (REDUCED) return;
    if (v) setRun((r) => r + 1);
    else setN(0);
  }, 0.5);

  useEffect(() => {
    if (REDUCED || run === 0) return;
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      i += 1;
      setN(i);
      const ch = ABSTRACT[i - 1];
      if (i < ABSTRACT.length) t = setTimeout(tick, ch === '.' || ch === ',' ? 140 : 12 + Math.random() * 18);
    };
    t = setTimeout(tick, 300);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <div ref={ref} className="pp-abstract mx-auto max-w-[620px] mt-10">
      <div className="text-center font-bold mb-2">Abstract</div>
      <p className="relative">
        <span className="sr-only">{ABSTRACT}</span>
        <span aria-hidden className="relative block">
          <span className="invisible">{ABSTRACT}</span>
          <span className="absolute inset-0">
            {ABSTRACT.slice(0, n)}
            <span className="pp-caret" />
          </span>
        </span>
      </p>
      <p className="mt-3 text-[0.95em]">
        <b className="pp-sc">Keywords:</b> computer vision · tabular machine learning · LLMs · feature engineering · ML systems · AWS SageMaker
      </p>
    </div>
  );
}

/* ───────────────────────────── Figure 1 ───────────────────────────── */

function FigurePortrait() {
  const ref = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const idle = 'detections: 2';
  const onMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--cx', `${x * 100}%`);
    el.style.setProperty('--cy', `${y * 100}%`);
    if (out.current) out.current.textContent = `(x, y) = (${Math.round(x * 1000)}, ${Math.round(y * 1000)})`;
  };
  return (
    <figure className="my-8">
      <div
        ref={ref}
        className="pp-fig1 mx-auto max-w-[360px]"
        onMouseMove={onMove}
        onMouseLeave={() => { if (out.current) out.current.textContent = idle; }}
      >
        <img src={`${BASE}robo.webp`} alt="Portrait of Abhishek Singh with detection boxes drawn around the face and glasses" width={1000} height={1000} />
        <div className="pp-cross-x" aria-hidden />
        <div className="pp-cross-y" aria-hidden />
        <div className="pp-det" aria-hidden><span className="pp-det-label">ml_engineer 0.98</span></div>
        <div className="pp-det2" aria-hidden><span>glasses 0.91</span></div>
        <span ref={out} className="pp-readout" aria-hidden>{idle}</span>
      </div>
      <figcaption className="pp-caption mt-3 max-w-[560px] mx-auto">
        <b>Figure 1:</b> Qualitative detection result on the author. The detector localises an <span className="pp-tt">ml_engineer</span> (0.98)
        and a pair of <span className="pp-tt">glasses</span> (0.91). Hover over the image to read pixel coordinates.
      </figcaption>
    </figure>
  );
}

/* ───────────────────────────── Algorithm 1 (steps through itself) ───────────────────────────── */

const ALGO: { text: ReactNode; ind?: boolean }[] = [
  { text: <><b>Input:</b> raw business data <span className="pp-math">𝒟</span></> },
  { text: <><b>Output:</b> a deployed, monitored model <span className="pp-math">f</span></> },
  { text: <><span className="pp-math">𝒟′</span> ← <span className="pp-sc">Clean</span>(<span className="pp-math">𝒟</span>) <span className="cm">▷ automated pipelines in Python &amp; R, −30% prep time</span></> },
  { text: <><span className="pp-math">X</span> ← <span className="pp-sc">Engineer</span>(<span className="pp-math">𝒟′</span>) <span className="cm">▷ categorical encoding, datetime extraction, scaling</span></> },
  { text: <><b>design</b> cloud architecture on AWS (S3, SageMaker) &amp; Azure <span className="cm">▷ e.g. patient-risk prediction</span></> },
  { text: <><b>for</b> <span className="pp-math">m</span> ∈ {'{'}Random Forest, CNN{'}'} <b>do</b></> },
  { text: <><span className="pp-math">f</span> ← <span className="pp-sc">Train</span>(<span className="pp-math">m</span>, <span className="pp-math">X</span>)</>, ind: true },
  { text: <><span className="pp-sc">Deploy</span>(<span className="pp-math">f</span>) via Flask; <span className="pp-sc">Monitor</span>(<span className="pp-math">f</span>)</>, ind: true },
  { text: <><b>end for</b></> },
  { text: <><b>return</b> <span className="pp-math">f</span></> },
];

function Algorithm() {
  const [line, setLine] = useState(-1);
  const visible = useRef(false);
  const ref = useVisibility<HTMLDivElement>((v) => { visible.current = v; if (!v) setLine(-1); }, 0.3);
  useEffect(() => {
    if (REDUCED) return;
    const iv = setInterval(() => {
      if (!visible.current) return;
      setLine((l) => (l + 1) % (ALGO.length + 2));
    }, 850);
    return () => clearInterval(iv);
  }, []);
  return (
    <div ref={ref} className="pp-algo my-7">
      <div className="pp-algo-head"><b>Algorithm 1</b> The author's production ML workflow at Arcap REIT</div>
      <ol>
        {ALGO.map((l, i) => (
          <li key={i} className={`${l.ind ? 'ind' : ''} ${line === i ? 'on' : ''}`}><span>{l.text}</span></li>
        ))}
      </ol>
    </div>
  );
}

/* ───────────────────────────── Figure 2: repo scatter ───────────────────────────── */

const VB_W = 560, VB_H = 350;
const PX = 50, PY = 12, PW = 370, PH = 290;
const LANG_STYLE: Record<string, { color: string; center: [number, number] }> = {
  Python: { color: '#1f77b4', center: [80, 70] },
  'Jupyter Notebook': { color: '#ff7f0e', center: [170, 160] },
  JavaScript: { color: '#2ca02c', center: [70, 245] },
  TypeScript: { color: '#9467bd', center: [100, 255] },
  'C++': { color: '#d62728', center: [260, 40] },
};
const styleFor = (l: string | null) =>
  LANG_STYLE[l ?? ''] ?? { color: '#7f7f7f', center: [150 + hash01(l ?? 'x') * 100, 230] as [number, number] };

function starPath(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

function ScatterFigure({ repos, featured, active, setActive }: {
  repos: GitHubRepo[]; featured: Set<string | number>; active: string | number | null; setActive: (id: string | number | null) => void;
}) {
  const [inView, setInView] = useState(REDUCED);
  const ref = useVisibility<HTMLDivElement>((v) => { if (v) setInView(true); }, 0.3);

  const CH = 5.7; // approx. label glyph width at 11px
  const pts = repos.map((p) => {
    const s = styleFor(p.language);
    const label = p.title.length > 24 ? p.title.slice(0, 23) + '…' : p.title;
    return {
      p, label, color: s.color,
      w: label.length * CH + 12,
      x: s.center[0] + (hash01(p.title, 1) - 0.5) * 90,
      y: s.center[1] + (hash01(p.title, 2) - 0.5) * 80,
    };
  });
  for (let it = 0; it < 200; it++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x - 6, b.x - 6);
        const dy = b.y - a.y;
        if (ox > 0 && Math.abs(dy) < 17) {
          const push = (17 - Math.abs(dy)) / 2 + 0.1;
          const s = dy === 0 ? (i % 2 ? 1 : -1) : Math.sign(dy);
          a.y -= push * s; b.y += push * s;
        }
      }
    }
    for (const q of pts) {
      q.x = Math.min(PW - q.w - 4, Math.max(10, q.x));
      q.y = Math.min(PH - 12, Math.max(12, q.y));
    }
  }
  const langs = Array.from(new Set(repos.map((r) => r.language ?? 'Other')));
  const act = pts.find((q) => q.p.id === active);
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <figure className="my-8">
      <div ref={ref} className="relative mx-auto max-w-[640px]">
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className={`pp-scatter w-full h-auto ${inView ? 'is-in' : ''}`} role="group" aria-label="Scatter plot of all repositories clustered by language">
          {/* axes */}
          <rect x={PX} y={PY} width={PW} height={PH} fill="#fff" stroke="#1b1b1b" strokeWidth={0.9} />
          {ticks.map((t, i) => (
            <g key={`x${t}`}>
              <line x1={PX + t * PW} x2={PX + t * PW} y1={PY + PH} y2={PY + PH + 4} stroke="#1b1b1b" strokeWidth={0.8} />
              <text x={PX + t * PW} y={PY + PH + 16} fontSize={11} textAnchor="middle" fill="#1b1b1b">{(i - 2) * 2}</text>
              <line x1={PX - 4} x2={PX} y1={PY + t * PH} y2={PY + t * PH} stroke="#1b1b1b" strokeWidth={0.8} />
              <text x={PX - 7} y={PY + t * PH + 4} fontSize={11} textAnchor="end" fill="#1b1b1b">{(2 - i) * 2}</text>
            </g>
          ))}
          <text x={PX + PW / 2} y={VB_H - 4} fontSize={12.5} textAnchor="middle" fontStyle="italic" fill="#1b1b1b">UMAP-1</text>
          <text x={14} y={PY + PH / 2} fontSize={12.5} textAnchor="middle" fontStyle="italic" fill="#1b1b1b" transform={`rotate(-90 14 ${PY + PH / 2})`}>UMAP-2</text>

          {/* points */}
          <g transform={`translate(${PX} ${PY})`}>
            {pts.map((q, i) => {
              const feat = featured.has(q.p.id);
              const on = active === q.p.id;
              return (
                <a
                  key={q.p.id}
                  href={q.p.html_url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${q.p.title}${q.p.language ? ` (${q.p.language})` : ''}`}
                  onMouseEnter={() => setActive(q.p.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(q.p.id)}
                  onBlur={() => setActive(null)}
                >
                  <g className="pp-pt" style={{ transitionDelay: `${i * 70}ms` }}>
                    <rect x={q.x - 8} y={q.y - 9} width={q.w + 8} height={18} fill="transparent" />
                    {on && <circle cx={q.x} cy={q.y} r={10} fill="none" stroke={q.color} strokeWidth={1} />}
                    {feat
                      ? <path d={starPath(q.x, q.y, on ? 8 : 6.5)} fill={q.color} stroke="#1b1b1b" strokeWidth={0.5} />
                      : <circle cx={q.x} cy={q.y} r={on ? 4.6 : 3.6} fill={q.color} fillOpacity={0.85} stroke="#1b1b1b" strokeWidth={0.4} />}
                    <text x={q.x + 10} y={q.y + 3.8} fontSize={11} fill={on ? '#000' : feat ? '#1b1b1b' : '#6b6b6b'} style={{ textTransform: 'capitalize' }}>
                      {q.label}
                    </text>
                  </g>
                </a>
              );
            })}
          </g>

          {/* legend outside the axes */}
          <g transform={`translate(${PX + PW + 14} ${PY + 2})`}>
            <rect x={0} y={0} width={VB_W - PX - PW - 18} height={langs.length * 18 + 34} fill="#fff" stroke="#c9c7bf" strokeWidth={0.8} />
            {langs.map((l, i) => (
              <g key={l} transform={`translate(10 ${16 + i * 18})`}>
                <circle cx={4} cy={-4} r={3.6} fill={styleFor(l === 'Other' ? null : l).color} stroke="#1b1b1b" strokeWidth={0.4} />
                <text x={14} y={0} fontSize={11} fill="#1b1b1b">{l === 'Jupyter Notebook' ? 'Jupyter' : l}</text>
              </g>
            ))}
            <g transform={`translate(10 ${16 + langs.length * 18})`}>
              <path d={starPath(4, -4, 5.5)} fill="#fff" stroke="#1b1b1b" strokeWidth={0.6} />
              <text x={14} y={0} fontSize={11} fill="#1b1b1b">featured</text>
            </g>
          </g>
        </svg>

        {act && (
          <div
            className="pp-tip"
            style={{
              left: `${((PX + act.x) / VB_W) * 100}%`,
              top: `${((PY + act.y) / VB_H) * 100}%`,
              transform: `translate(${act.x > PW / 2 ? 'calc(-100% - 14px)' : '14px'}, 12px)`,
            }}
          >
            <b className="capitalize">{act.p.title}</b>
            <div className="text-[12.5px] text-ink-3">{act.p.language ?? 'repository'} · ★ {act.p.stars ?? 0}</div>
            {act.p.description && <div className="mt-1">{act.p.description}</div>}
          </div>
        )}
      </div>
      <figcaption className="pp-caption mt-3 max-w-[560px] mx-auto">
        <b>Figure 2:</b> A two-dimensional projection of all {repos.length} public repositories by the author <Cite n={1} />,
        coloured by primary language. Stars (★) mark the six most recent projects analysed in Table 2. Hover a point for its summary;
        click to open the repository.
      </figcaption>
    </figure>
  );
}

/* ───────────────────────────── Paper ───────────────────────────── */

export default function Paper() {
  const { featured, all, loading } = useRepos();
  const [active, setActive] = useState<string | number | null>(null);
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<'email' | 'bib' | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [from, setFrom] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const copy = (what: 'email' | 'bib') => {
    navigator.clipboard.writeText(what === 'email' ? EMAIL : BIBTEX);
    setCopied(what);
    setTimeout(() => setCopied(null), 1800);
  };

  const validate = () => {
    if (!name.trim()) return setErr('Please enter your name.'), false;
    if (!from.trim()) return setErr('Please enter your e-mail address.'), false;
    if (!msg.trim()) return setErr('Please write a message.'), false;
    setErr('');
    return true;
  };
  const sendEmail = () => {
    if (!validate()) return;
    const subject = `Portfolio enquiry from ${name} (${from})`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
  };
  const sendWhatsApp = () => {
    if (!validate()) return;
    const intro = `Hi Abhishek, I am ${name} (${from}) reaching out from your portfolio.`;
    window.open(`https://wa.me/918126684451?text=${encodeURIComponent(`${intro}\n\n${msg}`)}`, '_blank');
  };

  // page entrance + "page n / N" indicator
  useEffect(() => {
    const pages = Array.from(document.querySelectorAll<HTMLElement>('.pp-page'));
    const enter = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); enter.unobserve(e.target); }
    }), { threshold: 0.05 });
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) setPage(Number((e.target as HTMLElement).dataset.page));
    }), { rootMargin: '-45% 0px -50% 0px' });
    pages.forEach((p) => { enter.observe(p); spy.observe(p); });
    return () => { enter.disconnect(); spy.disconnect(); };
  }, []);

  // reading progress
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        if (progressRef.current) progressRef.current.style.width = `${h > 0 ? (window.scrollY / h) * 100 : 0}%`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // keep the contribution calendar scrolled to the most recent weeks on narrow screens
  useEffect(() => {
    const el = calendarRef.current;
    if (!el) return;
    const toLatest = () => { if (el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth - el.clientWidth; };
    const mo = new MutationObserver(toLatest);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  const featuredIds = new Set(featured.map((f) => f.id));
  const goto = (id: string) => (e: ReactMouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  };

  return (
    <div className="min-h-screen">
      {/* ─────────── viewer toolbar ─────────── */}
      <header className="pp-toolbar">
        <div className="max-w-[1200px] mx-auto h-14 px-3 sm:px-5 flex items-center gap-3">
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <img src={`${BASE}Logo.webp`} alt="" width={28} height={28} className="w-7 h-7 rounded-sm object-cover" />
            <span className="text-[13px] truncate">singh_{YEAR}_ai-engineer.pdf</span>
          </a>

          <details className="relative ml-2 hidden md:block group">
            <summary className="pp-tool-btn cursor-pointer list-none select-none">
              Contents <ChevronDown size={14} className="group-open:rotate-180 transition-transform" />
            </summary>
            <nav className="absolute left-0 top-[calc(100%+6px)] w-72 rounded-lg bg-[#1f2124] border border-white/10 p-1.5 shadow-2xl" aria-label="Contents">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={(e) => { goto(s.id)(e); (e.currentTarget.closest('details') as HTMLDetailsElement).open = false; }}
                  className="flex justify-between gap-3 px-3 py-2 rounded-md text-[13px] hover:bg-white/10"
                >
                  <span><span className="text-white/50 mr-2 tabular-nums">{s.n || '–'}</span>{s.label}</span>
                  <span className="text-white/40 tabular-nums">p.{s.page}</span>
                </a>
              ))}
            </nav>
          </details>

          <div className="mx-auto text-[12.5px] text-white/70 tabular-nums hidden sm:block" aria-live="polite">
            Page <span className="text-white">{page}</span> / {TOTAL_PAGES}
          </div>

          <div className="ml-auto sm:ml-0 flex items-center gap-1">
            <a href="#cite" onClick={goto('cite')} className="pp-tool-btn hidden sm:inline-flex"><Quote size={14} /> Cite</a>
            <a href="#contact" onClick={goto('contact')} className="pp-tool-btn"><Mail size={14} /> <span className="hidden sm:inline">Contact</span></a>
            <a href={`${BASE}resume.pdf`} target="_blank" rel="noreferrer" className="pp-tool-btn primary">
              <Download size={14} /> <span className="hidden sm:inline">Résumé</span> PDF
            </a>
          </div>
        </div>
        <div ref={progressRef} className="pp-progress" />
      </header>

      <main id="top" className="px-2.5 sm:px-6 py-6 sm:py-10 flex flex-col gap-6 sm:gap-10">
        {/* ═══════════ PAGE 1 ═══════════ */}
        <Page n={1} stamp>
          <div className="text-center">
            <h1 className="pp-title text-[1.75em] sm:text-[2.15em] max-w-[760px] mx-auto">
              Abhishek Singh: Building Reliable ML Systems,<br className="hidden sm:block" /> from Messy Data to Deployment
            </h1>
            <div className="mt-7 text-[1.1em]">
              Abhishek Singh<sup>1,2</sup>
            </div>
            <div className="mt-1 text-[0.92em] text-ink-2">
              <sup>1</sup>Arcap REIT AI Solution &nbsp;&nbsp; <sup>2</sup>Indian Institute of Technology Guwahati
            </div>
            <div className="mt-1 text-[0.92em] text-ink-2">New Delhi, India · open to relocation &amp; remote</div>
            <div className="mt-2 pp-tt">
              <button type="button" onClick={() => copy('email')} className="pp-a inline-flex items-center gap-1.5 cursor-pointer">
                {EMAIL} {copied === 'email' ? <Check size={13} /> : <Copy size={12} className="opacity-60" />}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[0.95em]">
              <a className="pp-a" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">GitHub</a>
              <a className="pp-a" href="https://www.linkedin.com/in/abhishek-singh-sd" target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="pp-a" href={`${BASE}resume.pdf`} target="_blank" rel="noreferrer">Résumé (PDF)</a>
              <a className="pp-a" href="#contact" onClick={goto('contact')}>Contact</a>
            </div>
          </div>

          <TypedAbstract />

          <H1 id="introduction" n="1">Introduction</H1>
          <div className="pp-row">
            <p>
              Most machine-learning failures in industry are not caused by the model, but by the data that feeds it and the system around it.
              This portfolio documents an engineer who works on exactly that layer: turning raw, inconsistent records into reliable features,
              designing the cloud architecture that serves them, and deploying models that keep working after launch. My work spans
              healthcare-style risk prediction and computer vision with OpenCV and YOLO <Cite n={1} />.
            </p>
            <Note><b>Status.</b> Available for full-time AI/ML roles. Based in New Delhi; open to relocation and remote.</Note>
          </div>

          <FigurePortrait />

          <div className="pp-row">
            <div>
              <p>Our main contributions are:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1.5 text-left">
                <li>Automated data-cleaning pipelines in Python and R that <b>reduced manual data-preparation time by 30%</b> (§2).</li>
                <li>Feature-engineering methods for tabular data: categorical encoding, datetime extraction, scaling and normalisation (§2, Alg. 1).</li>
                <li>End-to-end cloud ML architecture on AWS (S3, SageMaker) and Azure, and Flask deployment of Random Forest and CNN models (§3).</li>
                <li>{loading ? 'A set of' : all.length} open-source repositories, with six studied in detail (§4), and verified benchmark results (§5) <Cite n={3} />.</li>
              </ul>
            </div>
            <Note><b>Reading guide.</b> Use <i>Contents</i> in the toolbar to jump between sections, or <i>Cite</i> to copy a BibTeX entry.</Note>
          </div>
        </Page>

        {/* ═══════════ PAGE 2 ═══════════ */}
        <Page n={2}>
          <H1 id="experience" n="2">Experience</H1>
          <H2 n="2.1">Data Scientist Trainee, Arcap REIT AI Solution</H2>
          <div className="pp-row">
            <div>
              <p>
                From August 2025 to January 2026 I worked as a data-science trainee at Arcap REIT AI Solution, owning the path from raw data
                to deployed model. The workflow is summarised in Algorithm 1; the individual contributions are listed below.
              </p>
              <Algorithm />
              <dl className="space-y-3">
                {EXPERIENCE.map((x, i) => (
                  <div key={x.title} className="grid grid-cols-[1.8em_1fr]">
                    <dt className="text-ink-2">({String.fromCharCode(97 + i)})</dt>
                    <dd className="text-justify"><b>{x.title}.</b> {x.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Note>
              <b>Duration.</b> Aug 2025 – Jan 2026.<br />
              <b>Role.</b> Data Scientist trainee.<br />
              <b>Headline result.</b> −30% manual data-prep time.
            </Note>
          </div>
        </Page>

        {/* ═══════════ PAGE 3 ═══════════ */}
        <Page n={3}>
          <H1 id="method" n="3">Method</H1>
          <div className="pp-row">
            <p>
              We model an ML system as a composition of four stages, each of which can fail independently. A model is only as good as the
              weakest stage in Eq. (1); most of my work targets the first two.
            </p>
            <Note>Composition is read right-to-left: data is cleaned first and deployed last.</Note>
          </div>

          <div className="pp-eq">
            <span>
              <span className="pp-math">f</span><sup>⋆</sup> = <span className="pp-sc">Deploy</span> ∘ <span className="pp-sc">Train</span> ∘{' '}
              <span className="pp-sc">Engineer</span> ∘ <span className="pp-sc">Clean</span>(<span className="pp-math">𝒟</span>)
            </span>
            <span className="pp-eq-n">(1)</span>
          </div>
          <div className="pp-eq">
            <span>
              <span className="pp-math">θ</span><sup>⋆</sup> = arg min<sub className="pp-math">θ</sub>{' '}
              𝔼<sub>(<span className="pp-math">x</span>,<span className="pp-math">y</span>)∼<span className="pp-math">𝒟′</span></sub>{' '}
              [ ℓ( <span className="pp-math">f<sub>θ</sub></span>(<span className="pp-math">x</span>), <span className="pp-math">y</span> ) ]
            </span>
            <span className="pp-eq-n">(2)</span>
          </div>

          <div className="pp-row">
            <p>
              where <span className="pp-math">𝒟′</span> is the cleaned dataset. Table 1 lists the tools used to implement each stage,
              grouped by domain.
            </p>
            <span />
          </div>

          <div className="mt-7 overflow-x-auto">
            <div className="pp-caption text-center mb-2"><b>Table 1:</b> Technical stack, grouped by domain.</div>
            <table className="pp-table stack min-w-0">
              <thead>
                <tr><th>Domain</th><th>Tools</th><th className="text-right">#</th></tr>
              </thead>
              <tbody>
                {STACK.map((s) => (
                  <tr key={s.domain}>
                    <td className="font-bold whitespace-nowrap pr-6">{s.domain}</td>
                    <td data-label="Tools">{s.tools.join(', ')}</td>
                    <td className="text-right tabular-nums hidden sm:table-cell">{s.tools.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Page>

        {/* ═══════════ PAGE 4 ═══════════ */}
        <Page n={4}>
          <H1 id="experiments" n="4">Experiments</H1>
          <div className="pp-row">
            <p>
              We study the author's public repositories <Cite n={1} />. Figure 2 embeds every repository in two dimensions and colours it by
              language; Table 2 summarises the six most recently updated projects, using the first paragraph of each README.
            </p>
            <Note>Hovering a row in Table 2 highlights the matching point in Figure 2, and vice versa.</Note>
          </div>

          {loading ? (
            <p className="my-10 text-center italic text-ink-3">Compiling figures… fetching repositories from GitHub.</p>
          ) : (
            <ScatterFigure repos={all} featured={featuredIds} active={active} setActive={setActive} />
          )}

          <div className="mt-8">
            <div className="pp-caption text-center mb-2"><b>Table 2:</b> The six most recently updated project repositories.</div>
            <table className="pp-table stack">
              <thead>
                <tr><th className="w-8">#</th><th>Repository</th><th>Lang.</th><th>Summary</th></tr>
              </thead>
              <tbody>
                {featured.map((r, i) => (
                  <tr
                    key={r.id}
                    className={active === r.id ? 'is-active' : ''}
                    onMouseEnter={() => setActive(r.id)}
                    onMouseLeave={() => setActive(null)}
                  >
                    <td className="tabular-nums text-ink-3">{i + 1}</td>
                    <td className="min-w-[10rem]">
                      <a className="pp-a capitalize font-bold" href={r.html_url} target="_blank" rel="noreferrer">{r.title}</a>
                    </td>
                    <td data-label="Language" className="whitespace-nowrap text-ink-2">{r.language === 'Jupyter Notebook' ? 'Jupyter' : r.language ?? '—'}</td>
                    <td className="text-[0.95em] leading-snug">{r.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <figure className="mt-12">
            <div ref={calendarRef} className="overflow-x-auto">
              <div className="w-fit mx-auto">
                <GitHubCalendar
                  username={GITHUB_USER}
                  colorScheme="light"
                  labels={{ totalCount: '{{count}} contributions in the last year' }}
                  theme={{ light: ['#eef1f5', '#c6dbef', '#6baed6', '#2171b5', '#08306b'] }}
                  fontSize={12}
                  blockSize={10}
                  blockMargin={3}
                  blockRadius={0}
                />
              </div>
            </div>
            <figcaption className="pp-caption mt-3 max-w-[560px] mx-auto">
              <b>Figure 3:</b> Daily commit activity over the past year <Cite n={1} />. Darker cells indicate more contributions.
            </figcaption>
          </figure>
        </Page>

        {/* ═══════════ PAGE 5 ═══════════ */}
        <Page n={5}>
          <H1 id="results" n="5">Results</H1>
          <div className="pp-row">
            <p>
              We evaluate on two public problem-solving benchmarks <Cite n={3} /> <Cite n={4} />. Results are reported in Table 3; the best
              result is shown in bold. On the SQL benchmark the author solves all 24 multi-table challenges, earning the 3-star gold badge.
            </p>
            <Note>Both results can be verified on the public profiles in the references.</Note>
          </div>

          <div className="mt-6 overflow-x-auto">
            <div className="pp-caption text-center mb-2"><b>Table 3:</b> Benchmark results. ★ = HackerRank badge level (max. 3).</div>
            <table className="pp-table stack">
              <thead>
                <tr><th>Benchmark</th><th>Domain</th><th>Covers</th><th className="text-right">Score</th><th className="text-right">Badge</th></tr>
              </thead>
              <tbody>
                {BENCHMARKS.map((b, i) => (
                  <tr key={b.title}>
                    <td className="font-bold whitespace-nowrap">{b.task}</td>
                    <td data-label="Domain" className="whitespace-nowrap">{b.domain}</td>
                    <td data-label="Covers" className="text-[0.93em] leading-snug">{b.body}</td>
                    <td data-label="Score" className={`text-right whitespace-nowrap tabular-nums ${i === 0 ? 'font-bold' : ''}`}>{b.score}</td>
                    <td data-label="Badge" className="text-right whitespace-nowrap">{'★'.repeat(b.stars)}<span className="text-ink-3/40">{'★'.repeat(3 - b.stars)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <figure className="mt-10">
            <a href="https://leetcode.com/u/abhi28031/" target="_blank" rel="noreferrer" className="block max-w-[520px] mx-auto border border-[#d6d4cc]">
              <img
                src="https://leetcard.jacoblin.cool/abhi28031?theme=light&font=Noto%20Serif&ext=activity&border=0&radius=0"
                alt="LeetCode statistics for user abhi28031"
                width={600}
                height={300}
                className="w-full block"
              />
            </a>
            <figcaption className="pp-caption mt-3 max-w-[560px] mx-auto">
              <b>Figure 4:</b> LeetCode statistics and recent activity <Cite n={4} />.
            </figcaption>
          </figure>

          <H1 id="training-data" n="6">Training Data</H1>
          <div className="pp-row">
            <p>
              The author was pre-trained on a broad computer-science curriculum and subsequently fine-tuned on data science and artificial
              intelligence (Table 4).
            </p>
            <span />
          </div>
          <div className="mt-6">
            <div className="pp-caption text-center mb-2"><b>Table 4:</b> Training stages.</div>
            <table className="pp-table stack">
              <thead>
                <tr><th>Stage</th><th>Institution &amp; programme</th><th>Years</th><th>Focus</th></tr>
              </thead>
              <tbody>
                {[...EDUCATION].reverse().map((e, i) => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap pp-sc">{i === 0 ? 'Pre-training' : 'Fine-tuning'}</td>
                    <td><b>{e.school}</b><br /><span className="text-ink-2">{e.program} · {e.type}</span></td>
                    <td data-label="Years" className="whitespace-nowrap tabular-nums">{e.years}</td>
                    <td data-label="Focus" className="text-[0.93em] leading-snug">{e.focus.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Page>

        {/* ═══════════ PAGE 6 ═══════════ */}
        <Page n={6}>
          <H1 id="conclusion" n="7">Conclusion</H1>
          <div className="pp-row">
            <p>
              We presented an AI engineer whose strengths lie in the unglamorous but decisive parts of machine learning: clean data, good
              features, sound architecture and dependable deployment. I am actively open to full-time AI Engineering, Data Science and
              Machine Learning systems roles. Whether you have an open role or a challenging problem, let's connect.
            </p>
            <Note><b>Correspondence:</b> <span className="pp-tt break-all">{EMAIL}</span><br /><b>WhatsApp:</b> +91 8126684451</Note>
          </div>

          <section id="contact" className="scroll-mt-20 mt-10 border-t-[1.6px] border-b-[1.6px] border-ink py-6">
            <h3 className="font-bold text-[1.08em] mb-1">Appendix A · Correspondence with the author</h3>
            <p className="text-ink-2 text-[0.95em] !text-left">Fill in the form below; it opens your e-mail client or WhatsApp with the message ready to send.</p>
            <form className="mt-6 grid gap-6" onSubmit={(e) => { e.preventDefault(); sendEmail(); }} noValidate>
              <div className="grid sm:grid-cols-2 gap-6">
                <label className="block">
                  <span className="text-[0.9em] pp-sc">Name</span>
                  <input id="name" className="pp-field" value={name} autoComplete="name" placeholder="Alex Rivera"
                    onChange={(e) => { setName(e.target.value); if (err) setErr(''); }} />
                </label>
                <label className="block">
                  <span className="text-[0.9em] pp-sc">E-mail</span>
                  <input id="email" type="email" className="pp-field" value={from} autoComplete="email" placeholder="alex@company.com"
                    onChange={(e) => { setFrom(e.target.value); if (err) setErr(''); }} />
                </label>
              </div>
              <label className="block">
                <span className="text-[0.9em] pp-sc">Message</span>
                <textarea id="message" rows={4} className="pp-field resize-none" value={msg}
                  placeholder="Tell me about the role, project, or machine learning problem…"
                  onChange={(e) => { setMsg(e.target.value); if (err) setErr(''); }} />
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <p role="alert" className="sm:mr-auto text-[0.92em] italic text-mpl-red min-h-5 !text-left">{err}</p>
                <button type="button" className="pp-btn" onClick={sendWhatsApp}>Send via WhatsApp</button>
                <button type="submit" className="pp-btn solid">Submit via e-mail</button>
              </div>
            </form>
          </section>

          <h2 id="references" className="pp-h1 scroll-mt-20">References</h2>
          <ol className="space-y-2 text-[0.92em]">
            {REFS.map((r) => (
              <li key={r.id} id={`ref-${r.id}`} className="grid grid-cols-[2.4em_1fr] scroll-mt-24 target:bg-[#fff3b0]">
                <span>[{r.id}]</span>
                <span>
                  {r.text}{' '}
                  <a className="pp-a pp-tt break-all" href={r.url} target="_blank" rel="noreferrer">
                    {r.url.startsWith('http') ? r.url.replace(/^https?:\/\//, '') : `${SITE_URL.replace(/^https?:\/\//, '')}resume.pdf`}
                  </a>
                </span>
              </li>
            ))}
          </ol>

          <div id="cite" className="scroll-mt-20 mt-10">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold">How to cite this engineer</span>
              <button type="button" onClick={() => copy('bib')} className="pp-btn !py-1 !px-3 !text-[14px]">
                {copied === 'bib' ? <><Check size={14} /> copied</> : <><Copy size={13} /> copy BibTeX</>}
              </button>
            </div>
            <pre className="pp-bib">{BIBTEX}</pre>
          </div>

          <p className="mt-10 text-center text-[0.85em] text-ink-3 !text-center">
            © {YEAR} Abhishek Singh · Typeset in Computer Modern · Built with React
          </p>
        </Page>
      </main>
    </div>
  );
}
