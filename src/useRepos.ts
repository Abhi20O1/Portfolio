import { useEffect, useState } from 'react';
import { type GitHubRepo, GITHUB_USER, FALLBACK_PROJECTS } from './data';

/** Fetches every public repo (for maps) plus the 6 latest project repos with a README summary. */
export function useRepos() {
  const [featured, setFeatured] = useState<GitHubRepo[]>([]);
  const [all, setAll] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`);
        const data = await res.json();
        if (!Array.isArray(data)) throw new Error('GitHub API limit exceeded');

        const own = data.filter((r: any) => !r.fork && r.name.toLowerCase() !== GITHUB_USER.toLowerCase());
        const toRepo = (r: any, description?: string): GitHubRepo => ({
          id: r.id,
          title: r.name.replace(/[-_]/g, ' '),
          html_url: r.html_url,
          language: r.language,
          stars: r.stargazers_count,
          description: description ?? r.description ?? '',
        });

        const skip = new Set(['fastapi', 'portfolio']);
        const top = await Promise.all(
          own.filter((r: any) => !skip.has(r.name.toLowerCase())).slice(0, 6).map(async (repo: any) => {
            let readme = '';
            try {
              let r = await fetch(`https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/main/README.md`);
              if (!r.ok) r = await fetch(`https://raw.githubusercontent.com/${GITHUB_USER}/${repo.name}/master/README.md`);
              if (r.ok) {
                const text = await r.text();
                const para = text.split('\n\n').find((p: string) => p.trim() && !/^(#|\[!|<|!\[)/.test(p.trim()));
                if (para) readme = para.replace(/[#*`_[\]]/g, '').replace(/\(https?:[^)]*\)/g, '').replace(/\s+/g, ' ').slice(0, 170).trim() + '…';
              }
            } catch { /* ignore README fetch errors */ }
            return toRepo(repo, readme || repo.description || 'Open source machine learning codebase.');
          })
        );

        if (cancelled) return;
        const topList = top.length ? top : FALLBACK_PROJECTS;
        const byId = new Map(topList.map((r) => [r.id, r]));
        setFeatured(topList);
        setAll(own.length ? own.map((r: any) => byId.get(r.id) ?? toRepo(r)) : topList);
      } catch {
        if (cancelled) return;
        setFeatured(FALLBACK_PROJECTS);
        setAll(FALLBACK_PROJECTS);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  return { featured, all, loading };
}
