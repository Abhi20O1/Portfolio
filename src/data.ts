export interface GitHubRepo {
  id: number | string;
  title: string;
  html_url: string;
  language: string | null;
  description: string;
  stars?: number;
}

export const EMAIL = 'abhi28031@gmail.com';
export const GITHUB_USER = 'Abhi20O1';

export const NAV = [
  { id: 'training', label: 'Training run' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'evaluation', label: 'Evaluation' },
  { id: 'projects', label: 'Projects' },
  { id: 'data', label: 'Training data' },
];

export const TAGS = ['computer-vision', 'tabular-ml', 'llm', 'feature-engineering', 'pytorch', 'aws-sagemaker'];

export const EXPERIENCE = [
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

export const STACK = [
  { domain: 'Deep Learning & LLMs', short: 'dl_llm', tools: ['PyTorch', 'Transformers', 'LLM', 'Hugging Face', 'Scikit-learn'] },
  { domain: 'Multimodal & Document AI', short: 'vision_doc', tools: ['OpenCV', 'YOLO', 'LangChain', 'LlamaIndex'] },
  { domain: 'Databases & Vector Stores', short: 'storage', tools: ['PostgreSQL', 'pgvector', 'Redis', 'SQL'] },
  { domain: 'Systems & Cloud Infra', short: 'infra', tools: ['Python', 'C++', 'FastAPI', 'Docker', 'AWS', 'Linux', 'Git'] },
];

export const EDUCATION = [
  {
    id: 'iitg',
    years: '2025 – 2026',
    school: 'Indian Institute of Technology (IIT) Guwahati',
    program: 'Data Science & Artificial Intelligence',
    type: 'Data Science Minor',
    focus: ['Advanced Machine Learning', 'Deep Neural Networks', 'Linear Algebra', 'Convex Optimization', 'Probability Theory'],
  },
  {
    id: 'jss',
    years: '2020 – 2024',
    school: 'JSS Academy of Technical Education, Noida',
    program: 'B.Tech in Computer Science & Engineering',
    type: 'Undergraduate Degree',
    focus: ['Data Structures & Algorithms', 'Distributed Systems', 'Operating Systems', 'Database Management', 'System Networks'],
  },
];

export const BENCHMARKS = [
  {
    task: 'SQL',
    domain: 'Relational SQL Domain',
    stars: 3,
    title: 'SQL 3-Star Gold Badge',
    body: 'Solved 24 multi-table challenges covering window functions (ROW_NUMBER, DENSE_RANK, LEAD/LAG), recursive CTEs, and aggregated joins on massive schemas.',
    score: '24 / 24',
    scoreLabel: 'challenges solved',
    pct: 100,
  },
  {
    task: 'C++',
    domain: 'Systems Language Domain',
    stars: 1,
    title: 'C++ 1-Star Badge',
    body: 'Systems programming: pointer arithmetic, manual memory allocation, low-level data structures, and computational algorithmic complexity.',
    score: '1★',
    scoreLabel: 'language proficiency verified',
    pct: 33,
  },
];

export const FALLBACK_PROJECTS: GitHubRepo[] = [
  {
    id: 'glove',
    title: 'Glove Detection',
    html_url: `https://github.com/${GITHUB_USER}`,
    language: 'Jupyter Notebook',
    stars: 0,
    description: 'Real-time detection system built with YOLOv8 that generates annotation images and detailed JSON logs for auditing.',
  },
  {
    id: 'weather',
    title: 'Weather Forecasting',
    html_url: `https://github.com/${GITHUB_USER}`,
    language: 'Python',
    stars: 0,
    description: 'Collects weather observations, trains a Random Forest classifier, and predicts weather conditions from recent measurements.',
  },
  {
    id: 'movies',
    title: 'Movie Recommendation System',
    html_url: `https://github.com/${GITHUB_USER}`,
    language: 'Jupyter Notebook',
    stars: 0,
    description: 'A Streamlit recommendation app that suggests movies using precomputed similarity data and poster artwork.',
  },
  {
    id: 'ml',
    title: 'Machine Learning',
    html_url: `https://github.com/${GITHUB_USER}`,
    language: 'Jupyter Notebook',
    stars: 0,
    description: 'A compact notebook repository covering supervised-learning fundamentals with scikit-learn.',
  },
];

export const pad = (n: number) => String(n).padStart(2, '0');

/** Small deterministic hash → [0, 1). Used to place projects in the "embedding space". */
export function hash01(s: string, salt = 0) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}
