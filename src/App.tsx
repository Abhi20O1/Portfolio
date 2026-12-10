import { useState, useEffect, useRef } from 'react';
import type { ReactNode, MouseEvent as ReactMouseEvent } from 'react';
import { GitHubCalendar } from 'react-github-calendar';
import { ArrowUpRight, ArrowRight, Copy, Check, Star, Send, MessageCircle } from 'lucide-react';

interface GitHubRepo {
  id: number | string;
  title: string;
  html_url: string;
  language: string | null;
  description: string;
  stars?: number;
}

const EMAIL = 'abhi28031@gmail.com';
const BASE = import.meta.env.BASE_URL;
const YEAR = new Date().getFullYear();

const NAV = [
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Stack' },
  { id: 'problem-solving', label: 'Problem Solving' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
];

const EXPERIENCE = [
  {
    title: 'Data Pipeline Development',
    body: 'Developed automated data cleaning pipelines using Python and R, reducing manual data preparation time by 30%.',
  },
  {
    title: 'Feature Engineering',
    body: 'Implementing advanced preprocessing techniques including categorical encoding, datetime extraction, and scaling/normalization to optimize data for machine learning models.',
  },
  {
    title: 'ML System Architecture',
    body: 'Designing end-to-end cloud-based AI architecture using AWS (S3, SageMaker) and Azure for scenarios like Patient Risk Prediction.',
  },
  {
    title: 'Model Deployment',
    body: 'Deployed Random Forest and CNN models via Flask, ensuring scalability and monitoring.',
  },
];

const STACK = [
  { domain: 'Deep Learning & LLMs', tools: ['PyTorch', 'Transformers', 'LLM', 'Hugging Face', 'Scikit-learn'] },
  { domain: 'Multimodal & Document AI', tools: ['OpenCV', 'YOLO', 'LangChain', 'LlamaIndex'] },
  { domain: 'Databases & Vector Stores', tools: ['PostgreSQL', 'pgvector', 'Redis', 'SQL'] },
  { domain: 'Systems & Cloud Infra', tools: ['Python', 'C++', 'FastAPI', 'Docker', 'AWS (S3, SageMaker)', 'Linux', 'Git'] },
];

const EDUCATION = [
  {
    years: '2025 – 2026',
    school: 'Indian Institute of Technology (IIT) Guwahati',
    program: 'Data Science & Artificial Intelligence',
    type: 'Data Science Minor',
    focus: 'Advanced Machine Learning, Deep Neural Networks, Linear Algebra, Convex Optimization, and Probability Theory.',
  },
  {
    years: '2020 – 2024',
    school: 'JSS Academy of Technical Education, Noida',
    program: 'B.Tech in Computer Science & Engineering',
    type: 'Undergraduate Degree',
    focus: 'Data Structures & Algorithms, Distributed Systems, Operating Systems, Database Management and System Networks.',
  },
];

const FALLBACK_PROJECTS: GitHubRepo[] = [
  {
    id: 'rag',
    title: 'Multimodal Document RAG',
    html_url: 'https://github.com/Abhi20O1',
    language: 'Python',
    stars: 8,
    description: 'Hybrid Vision-Language pipeline extracting structured tabular covenants from high-resolution legal deeds.',
  },
  {
    id: 'vllm',
    title: 'FineTuned LLM Inference',
    html_url: 'https://github.com/Abhi20O1',
    language: 'Python',
    stars: 12,
    description: 'High-throughput token serving with vLLM, Pydantic AST schema enforcement, and FlashAttention-2 benchmarks.',
  },
  {
    id: 'retriever',
    title: 'Dense Sparse Retriever',
    html_url: 'https://github.com/Abhi20O1',
    language: 'C++',
    stars: 6,
    description: 'ColBERT multi-vector scoring integrated with BM25 inverted index for legal and financial cross-search.',
  },
  {
    id: 'vision',
    title: 'Autonomous Vision Agent',
    html_url: 'https://github.com/Abhi20O1',
    language: 'Python',
    stars: 5,
    description: 'Computer vision framework tracking document bounding boxes, optical flow, and edge segmentation in real time.',
  },
];

const pad = (n: number) => String(n).padStart(2, '0');

/* ─────────────────────────── Building blocks ─────────────────────────── */

function SectionHead({ index, cmd, title, aside }: { index: number; cmd: string; title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-[1.5px] border-ink pb-5 mb-10 sm:mb-12">
      <div>
        <div className="font-mono text-xs text-ink-3 mb-3">
          In [{index}]: <span className="text-signal-ink">{cmd}</span>
        </div>
        <h2 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight">{title}</h2>
      </div>
      {aside ?? <span className="hidden sm:block font-mono text-xs text-ink-3">§{pad(index)}</span>}
    </div>
  );
}

function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  const onMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--cx', `${x * 100}%`);
    el.style.setProperty('--cy', `${y * 100}%`);
    if (readoutRef.current) readoutRef.current.textContent = `x ${x.toFixed(3)}  y ${y.toFixed(3)}`;
  };

  const onLeave = () => {
    if (readoutRef.current) readoutRef.current.textContent = 'inference · 1 object';
  };

  return (
    <figure className="w-full max-w-md lg:ml-auto">
      <div className="relative">
        {/* registration marks */}
        <span className="absolute -top-3 -left-3 w-3 h-3 border-t-[1.5px] border-l-[1.5px] border-ink" aria-hidden />
        <span className="absolute -top-3 -right-3 w-3 h-3 border-t-[1.5px] border-r-[1.5px] border-ink" aria-hidden />
        <span className="absolute -bottom-3 -left-3 w-3 h-3 border-b-[1.5px] border-l-[1.5px] border-ink" aria-hidden />
        <span className="absolute -bottom-3 -right-3 w-3 h-3 border-b-[1.5px] border-r-[1.5px] border-ink" aria-hidden />

        <div ref={ref} className="portrait" onMouseMove={onMove} onMouseLeave={onLeave}>
          <img src={`${BASE}robo.webp`} alt="Portrait of Abhishek Singh" width={1000} height={1000} />
          <div className="scanline" aria-hidden />
          <div className="crosshair-x" aria-hidden />
          <div className="crosshair-y" aria-hidden />
          <div className="bbox" aria-hidden>
            <span className="bbox-label">person: abhishek · 0.98</span>
            <span className="bbox-corner tl" />
            <span className="bbox-corner tr" />
            <span className="bbox-corner bl" />
            <span className="bbox-corner br" />
          </div>
          <span ref={readoutRef} className="readout" aria-hidden>
            inference · 1 object
          </span>
        </div>
      </div>
      <figcaption className="mt-5 flex justify-between gap-4 font-mono text-[11px] text-ink-3">
        <span>FIG. 01 — Abhishek Singh</span>
        <span>Data Science Trainee, Arcap REIT</span>
      </figcaption>
    </figure>
  );
}

/* ─────────────────────────────── App ─────────────────────────────── */

export default function App() {
  const [projects, setProjects] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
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
    const centerCalendar = () => {
      if (el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    };
    centerCalendar();
    const observer = new MutationObserver(centerCalendar);
    observer.observe(el, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const validate = () => {
    if (!contactName.trim()) return setFormError('Please enter your name.'), false;
    if (!contactEmail.trim()) return setFormError('Please enter your email.'), false;
    if (!contactMessage.trim()) return setFormError('Please enter a message.'), false;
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
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 600);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    const id = setTimeout(() => document.querySelectorAll('.reveal').forEach((el) => observer.observe(el)), 50);
    return () => {
      clearTimeout(id);
      observer.disconnect();
    };
  }, [projects]);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch('https://api.github.com/users/Abhi20O1/repos?sort=updated&per_page=8');
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error('GitHub API limit exceeded');

        const filtered = data.filter((r: any) => r.name !== 'Abhi20O1' && r.name.toLowerCase() !== 'fastapi' && !r.fork);
        const reposWithReadme = await Promise.all(
          filtered.slice(0, 6).map(async (repo: any) => {
            let readmeText = '';
            try {
              let readmeRes = await fetch(`https://raw.githubusercontent.com/Abhi20O1/${repo.name}/main/README.md`);
              if (!readmeRes.ok) readmeRes = await fetch(`https://raw.githubusercontent.com/Abhi20O1/${repo.name}/master/README.md`);
              if (readmeRes.ok) {
                const text = await readmeRes.text();
                const firstPara = text.split('\n\n').find((p: string) => p.trim() && !p.startsWith('#') && !p.startsWith('[!') && !p.startsWith('<'));
                if (firstPara) readmeText = firstPara.replace(/[#*`_[\]]/g, '').slice(0, 160).trim() + '…';
              }
            } catch { /* ignore README fetch errors */ }

            return {
              id: repo.id,
              title: repo.name.replace(/[-_]/g, ' '),
              html_url: repo.html_url,
              language: repo.language,
              stars: repo.stargazers_count,
              description: readmeText || repo.description || 'Production open source machine learning codebase.',
            };
          })
        );
        setProjects(reposWithReadme);
      } catch {
        setProjects(FALLBACK_PROJECTS);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  const tickerItems = STACK.flatMap((s) => s.tools);

  return (
    <div className="min-h-screen text-ink">
      <div className="grain" aria-hidden />

      {/* ─────────── NAV ─────────── */}
      <header className="fixed top-0 inset-x-0 z-50 bg-paper/85 backdrop-blur-md border-b border-rule">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#about" className="flex items-center gap-3 group">
            <img
              src={`${BASE}Logo.webp`}
              alt=""
              className="w-8 h-8 object-cover"
              width={32}
              height={32}
            />
            <span className="font-serif text-2xl leading-none tracking-tight">
              Abhishek <span className="italic text-signal-ink">Singh</span>
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-6 font-mono text-[11px] text-ink-2" aria-label="Sections">
            {NAV.map((n, i) => (
              <a key={n.id} href={`#${n.id}`} className="group hover:text-ink">
                <span className="text-ink-3 group-hover:text-signal-ink">{pad(i + 1)}</span>{' '}
                <span className="link-u">{n.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] px-3 py-2 border border-rule hover:border-ink transition-colors"
            >
              {copiedEmail ? <Check size={12} className="text-signal-ink" /> : <Copy size={12} />}
              {copiedEmail ? 'copied' : 'email'}
            </button>
            <a
              href="#contact"
              onClick={scrollToContact}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] px-3.5 py-2 bg-ink text-paper hover:bg-signal transition-colors"
            >
              contact <ArrowRight size={12} />
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* ─────────── HERO ─────────── */}
        <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 sm:pt-36 pb-16 sm:pb-24">
          {/* meta strip */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] text-ink-3 border-y border-rule py-3 mb-12 sm:mb-16">
            <span className="inline-flex items-center gap-2 text-ink">
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-signal animate-ping opacity-60 motion-reduce:hidden" />
                <span className="relative w-2 h-2 rounded-full bg-signal" />
              </span>
              status: available for full-time AI/ML roles
            </span>
            <span>loc: New Delhi, IN · 28.61°N 77.21°E</span>
            <span className="hidden md:inline">model: AI Engineer & Data Scientist</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <h1 className="font-serif text-[clamp(4rem,13vw,9.5rem)] leading-[0.85] tracking-[-0.02em]">
                Abhishek
                <br />
                <span className="italic text-signal">Singh</span>
                <span className="caret text-signal font-sans font-light">_</span>
              </h1>

              <p className="mt-8 text-lg sm:text-xl leading-relaxed text-ink-2 max-w-xl">
                AI Engineer & Data Scientist. Specialized in{' '}
                <em className="font-serif text-2xl not-italic text-ink">data cleaning & feature engineering</em>, scalable{' '}
                <em className="font-serif text-2xl not-italic text-ink">system architecture design</em>, and high-performance
                ML pipelines across healthcare and computer vision.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  onClick={scrollToContact}
                  className="inline-flex items-center gap-2 bg-ink text-paper px-5 py-3 text-sm font-medium hover:bg-signal transition-colors"
                >
                  Get in touch <ArrowRight size={15} />
                </a>
                <a
                  href={`${BASE}resume.pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 border-[1.5px] border-ink px-5 py-[10px] text-sm font-medium hover:bg-ink hover:text-paper transition-colors"
                >
                  Resume.pdf
                </a>
                <div className="flex items-center gap-5 ml-2 font-mono text-xs">
                  <a href="https://www.linkedin.com/in/abhishek-singh-sd" target="_blank" rel="noreferrer" className="link-u inline-flex items-center gap-1">
                    LinkedIn <ArrowUpRight size={13} />
                  </a>
                  <a href="https://github.com/Abhi20O1" target="_blank" rel="noreferrer" className="link-u inline-flex items-center gap-1">
                    GitHub <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>

              <dl className="mt-14 grid grid-cols-1 sm:grid-cols-3 border-t-[1.5px] border-ink">
                {[
                  ['current', 'Data Science Trainee · Arcap REIT'],
                  ['studying', 'IIT Guwahati — Data Science'],
                  ['ranked', 'HackerRank 3★ SQL Gold'],
                ].map(([k, v], i) => (
                  <div key={k} className={`pt-4 pb-2 sm:pr-4 ${i > 0 ? 'sm:pl-4 sm:border-l border-rule' : ''}`}>
                    <dt className="font-mono text-[11px] text-ink-3">{k}</dt>
                    <dd className="mt-1 text-sm font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end px-3">
              <Portrait />
            </div>
          </div>
        </section>

        {/* ─────────── TICKER ─────────── */}
        <div className="border-y-[1.5px] border-ink bg-ink text-paper py-3 marquee" aria-hidden>
          <div className="marquee-track font-mono text-xs">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0">
                {tickerItems.map((t) => (
                  <span key={`${dup}-${t}`} className="px-5 whitespace-nowrap">
                    <span className="text-signal mr-5">✕</span>
                    {t}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-24 sm:py-32 flex flex-col gap-28 sm:gap-36">
          {/* ─────────── EXPERIENCE ─────────── */}
          <section id="experience" className="reveal scroll-mt-24">
            <SectionHead index={1} cmd="experience.log()" title={<>Work <span className="italic">experience</span></>} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <div className="font-mono text-xs text-ink-3">Aug 2025 → Jan 2026</div>
                  <h3 className="font-serif text-4xl mt-3 leading-tight">Arcap REIT AI Solution</h3>
                  <div className="mt-2 inline-block font-mono text-xs bg-signal text-white px-2 py-1">Data Scientist trainee</div>
                </div>
              </div>

              <ol className="lg:col-span-8 border-t border-rule">
                {EXPERIENCE.map((item, i) => (
                  <li key={item.title} className="grid grid-cols-[3rem_1fr] sm:grid-cols-[4rem_1fr] gap-2 py-6 border-b border-rule">
                    <span className="font-mono text-xs text-signal-ink pt-1">step {pad(i + 1)}</span>
                    <div>
                      <h4 className="text-lg font-semibold tracking-tight">{item.title}</h4>
                      <p className="mt-1.5 text-ink-2 leading-relaxed">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ─────────── STACK ─────────── */}
          <section id="skills" className="reveal scroll-mt-24">
            <SectionHead index={2} cmd="stack.head()" title={<>Technical <span className="italic">stack</span></>} />

            <div className="overflow-x-auto bg-paper/70">
              <table className="df min-w-[560px]">
                <thead>
                  <tr>
                    <th />
                    <th>domain</th>
                    <th>tools</th>
                    <th className="text-right">n</th>
                  </tr>
                </thead>
                <tbody>
                  {STACK.map((row, i) => (
                    <tr key={row.domain}>
                      <td className="idx">{i}</td>
                      <td className="font-serif text-2xl leading-tight whitespace-nowrap pr-8">{row.domain}</td>
                      <td>
                        <div className="flex flex-wrap gap-x-1 gap-y-1.5 font-mono text-[13px] text-ink-2">
                          {row.tools.map((t, j) => (
                            <span key={t}>
                              {t}
                              {j < row.tools.length - 1 && <span className="text-ink-3">,</span>}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="text-right font-mono text-xs text-ink-3">{row.tools.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="font-mono text-[11px] text-ink-3 mt-3">
                [{STACK.length} rows × 3 columns]
              </div>
            </div>
          </section>

          {/* ─────────── PROBLEM SOLVING ─────────── */}
          <section id="problem-solving" className="reveal scroll-mt-24">
            <SectionHead
              index={3}
              cmd="benchmarks.eval()"
              title={<>Problem <span className="italic">solving</span></>}
              aside={
                <div role="tablist" aria-label="Platform" className="flex font-mono text-xs border-[1.5px] border-ink self-start sm:self-auto">
                  {(['hackerrank', 'leetcode'] as const).map((p) => (
                    <button
                      key={p}
                      role="tab"
                      aria-selected={algoPlatform === p}
                      type="button"
                      onClick={() => setAlgoPlatform(p)}
                      className={`px-3.5 py-2 transition-colors ${algoPlatform === p ? 'bg-ink text-paper' : 'hover:bg-paper-2'}`}
                    >
                      {p === 'hackerrank' ? 'HackerRank' : 'LeetCode'}
                    </button>
                  ))}
                </div>
              }
            />

            {algoPlatform === 'hackerrank' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 border-[1.5px] border-ink bg-paper">
                {[
                  {
                    domain: 'Relational SQL Domain',
                    stars: 3,
                    title: 'SQL 3-Star Gold Badge',
                    body: 'Solved 24 multi-table challenges covering window functions (ROW_NUMBER, DENSE_RANK, LEAD/LAG), recursive CTEs, and aggregated joins on massive schemas.',
                    metric: '24 / 24 challenges solved',
                  },
                  {
                    domain: 'Systems Language Domain',
                    stars: 1,
                    title: 'C++ 1-Star Badge',
                    body: 'Systems programming: pointer arithmetic, manual memory allocation, low-level data structures, and computational algorithmic complexity.',
                    metric: 'Language proficiency verified',
                  },
                ].map((b, i) => (
                  <article key={b.title} className={`p-6 sm:p-8 flex flex-col gap-6 ${i === 1 ? 'border-t-[1.5px] md:border-t-0 md:border-l-[1.5px] border-ink' : ''}`}>
                    <div className="flex items-center justify-between font-mono text-[11px] text-ink-3">
                      <span>{b.domain}</span>
                      <span className="flex gap-0.5" aria-label={`${b.stars} of 3 stars`}>
                        {[0, 1, 2].map((s) => (
                          <Star key={s} size={14} className={s < b.stars ? 'text-signal fill-signal' : 'text-ink/20'} />
                        ))}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-serif text-4xl leading-tight">{b.title}</h3>
                      <p className="mt-3 text-ink-2 leading-relaxed">{b.body}</p>
                    </div>
                    <div className="mt-auto pt-4 border-t border-rule flex items-center justify-between gap-4 font-mono text-xs">
                      <span>{b.metric}</span>
                      <a
                        href="https://www.hackerrank.com/profile/abhi28031"
                        target="_blank"
                        rel="noreferrer"
                        className="link-u inline-flex items-center gap-1 text-signal-ink"
                      >
                        verify <ArrowUpRight size={13} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <a href="https://leetcode.com/u/abhi28031/" target="_blank" rel="noreferrer" className="block max-w-xl mx-auto border-[1.5px] border-ink hover:border-signal transition-colors">
                <img
                  src="https://leetcard.jacoblin.cool/abhi28031?theme=light&font=Geist&ext=activity"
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
              cmd="github.repos(sort='updated')"
              title={<>Selected <span className="italic">projects</span></>}
              aside={
                <a href="https://github.com/Abhi20O1" target="_blank" rel="noreferrer" className="link-u font-mono text-xs inline-flex items-center gap-1 self-start sm:self-auto">
                  @Abhi20O1 <ArrowUpRight size={13} />
                </a>
              }
            />

            {loading ? (
              <div className="font-mono text-sm text-ink-3 py-12">
                fetching repositories<span className="caret">…</span>
              </div>
            ) : (
              <ul>
                {projects.map((proj, i) => (
                  <li key={proj.id} className="border-b border-rule">
                    <a
                      href={proj.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="proj-row grid grid-cols-[2.5rem_1fr_auto] sm:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1.4fr)_7rem_2rem] gap-x-4 gap-y-2 items-baseline py-7 focus:outline-none"
                    >
                      <span className="font-mono text-xs text-ink-3">{pad(i + 1)}</span>
                      <h3 className="font-serif text-3xl sm:text-4xl leading-[1.05] capitalize">{proj.title}</h3>
                      <ArrowUpRight size={22} className="proj-arrow sm:hidden justify-self-end" />
                      <p className="col-start-2 col-span-2 sm:col-span-1 sm:col-start-3 text-sm text-ink-2 leading-relaxed line-clamp-3">
                        {proj.description}
                      </p>
                      <span className="col-start-2 sm:col-start-4 font-mono text-[11px] text-ink-3 flex items-center gap-3">
                        <span>{proj.language || 'Python'}</span>
                        <span className="inline-flex items-center gap-1">
                          <Star size={11} /> {proj.stars ?? 0}
                        </span>
                      </span>
                      <ArrowUpRight size={22} className="proj-arrow hidden sm:block justify-self-end" />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-16">
              <div className="flex items-center justify-between font-mono text-[11px] text-ink-3 mb-4">
                <span>FIG. 02 — commit activity · @Abhi20O1</span>
                <span className="hidden sm:inline">last 365 days</span>
              </div>
              <div ref={calendarScrollRef} className="overflow-x-auto border-[1.5px] border-ink bg-paper p-5 sm:p-8">
                <div className="w-fit mx-auto">
                  <GitHubCalendar
                    username="Abhi20O1"
                    colorScheme="light"
                    labels={{ totalCount: '{{count}} contributions in the last year' }}
                    theme={{ light: ['#e4ded0', '#f4b9a2', '#ee8a63', '#e5481c', '#9e2e0b'] }}
                    fontSize={12}
                    blockSize={11}
                    blockMargin={3}
                    blockRadius={0}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ─────────── EDUCATION ─────────── */}
          <section id="education" className="reveal scroll-mt-24">
            <SectionHead index={5} cmd="education.describe()" title={<span className="italic">Education</span>} />

            <div className="flex flex-col">
              {EDUCATION.map((e) => (
                <article key={e.school} className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 py-8 border-b border-rule">
                  <div className="md:col-span-3 font-mono text-xs text-ink-3 flex md:flex-col gap-3 md:gap-1">
                    <span className="text-ink">{e.years}</span>
                    <span>{e.type}</span>
                  </div>
                  <div className="md:col-span-9">
                    <h3 className="font-serif text-3xl sm:text-4xl leading-tight">{e.school}</h3>
                    <div className="mt-1 text-signal-ink font-medium">{e.program}</div>
                    <p className="mt-3 text-sm text-ink-2 leading-relaxed max-w-2xl">
                      <span className="font-mono text-[11px] text-ink-3 mr-2">focus →</span>
                      {e.focus}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* ─────────── CONTACT (dark) ─────────── */}
        <section id="contact" className="bg-night text-paper scroll-mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-24 sm:py-32 reveal">
            <div className="font-mono text-xs text-paper/50 mb-4">
              In [6]: <span className="text-signal">contact.send()</span>
            </div>
            <h2 className="font-serif text-[clamp(3.25rem,10vw,8rem)] leading-[0.9] tracking-tight">
              Let's build <span className="italic text-signal">together.</span>
            </h2>

            <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-14">
              <div className="lg:col-span-5 flex flex-col gap-10">
                <p className="text-paper/70 text-lg leading-relaxed">
                  I'm actively open to full-time AI Engineering, Data Science, and Machine Learning systems roles. Whether you have an
                  open role or a challenging problem, let's connect.
                </p>
                <dl className="font-mono text-sm flex flex-col gap-4">
                  {[
                    ['email', <button key="e" type="button" onClick={handleCopyEmail} className="link-u inline-flex items-center gap-2 text-left">{EMAIL} {copiedEmail ? <Check size={13} className="text-signal" /> : <Copy size={13} className="opacity-50" />}</button>],
                    ['whatsapp', '+91 8126684451'],
                    ['location', 'New Delhi, India — open to relocation & remote'],
                  ].map(([k, v]) => (
                    <div key={k as string} className="grid grid-cols-[6rem_1fr] gap-2 border-b border-paper/10 pb-4">
                      <dt className="text-paper/40">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <form className="lg:col-span-7 flex flex-col gap-8" onSubmit={(e) => { e.preventDefault(); handleEmailSubmit(); }} noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <label className="block">
                    <span className="font-mono text-[11px] text-paper/50">name</span>
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      value={contactName}
                      onChange={(e) => { setContactName(e.target.value); if (formError) setFormError(''); }}
                      placeholder="Alex Rivera"
                      className="field"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono text-[11px] text-paper/50">email</span>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={contactEmail}
                      onChange={(e) => { setContactEmail(e.target.value); if (formError) setFormError(''); }}
                      placeholder="alex@company.com"
                      className="field"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="font-mono text-[11px] text-paper/50">message</span>
                  <textarea
                    id="message"
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => { setContactMessage(e.target.value); if (formError) setFormError(''); }}
                    placeholder="Tell me about the role, project, or machine learning problem…"
                    className="field resize-none"
                  />
                </label>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <p role="alert" className="font-mono text-xs text-signal min-h-4 sm:mr-auto">
                    {formError && `error: ${formError}`}
                  </p>
                  <button
                    type="button"
                    onClick={handleWhatsAppSubmit}
                    className="inline-flex items-center justify-center gap-2 border border-paper/30 hover:border-paper px-5 py-3 text-sm font-medium transition-colors"
                  >
                    <MessageCircle size={15} /> WhatsApp
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 bg-signal hover:bg-paper hover:text-ink text-white px-6 py-3 text-sm font-medium transition-colors"
                  >
                    <Send size={15} /> Send email
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* ─────────── FOOTER ─────────── */}
          <footer className="border-t border-paper/10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 font-mono text-[11px] text-paper/50">
              <span>© {YEAR} Abhishek Singh · AI & Data Science Engineer</span>
              <nav className="flex flex-wrap justify-center gap-5" aria-label="Profiles">
                {[
                  ['GitHub', 'https://github.com/Abhi20O1'],
                  ['LinkedIn', 'https://www.linkedin.com/in/abhishek-singh-sd'],
                  ['HackerRank', 'https://www.hackerrank.com/profile/abhi28031'],
                  ['LeetCode', 'https://leetcode.com/u/abhi28031/'],
                ].map(([label, href]) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" className="link-u hover:text-paper">
                    {label}
                  </a>
                ))}
              </nav>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}
