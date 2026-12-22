import { DEFAULT_GITHUB_PULSE } from "./default-data";
import type { GitHubPulseData } from "./types";

interface GhRepo {
  name: string;
  language: string | null;
  html_url: string;
  updated_at: string;
  homepage: string | null;
  fork: boolean;
}

export async function getGitHubPulse(username: string): Promise<GitHubPulseData> {
  const cleanUser = username.replace(/[^a-zA-Z0-9-]/g, "") || "shahroz-tech";
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "shahroz-portfolio-app",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${cleanUser}`, { headers, next: { revalidate: 3600 } }),
      fetch(`https://api.github.com/users/${cleanUser}/repos?per_page=100&sort=updated`, { headers, next: { revalidate: 3600 } }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return { ...DEFAULT_GITHUB_PULSE, username: cleanUser };
    }

    const userData = (await userRes.json()) as { public_repos?: number; followers?: number };
    const reposData = (await reposRes.json()) as GhRepo[];
    const ownRepos = reposData.filter((r) => !r.fork);

    const langCounts = new Map<string, number>();
    for (const repo of ownRepos) {
      if (!repo.language) continue;
      langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
    }

    const totalLang = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1;
    const languages = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        pct: Math.max(2, Math.round((count / totalLang) * 100)),
      }));

    const recentRepos = ownRepos.slice(0, 5).map((r) => ({
      name: r.name,
      language: r.language || "Code",
      url: r.html_url,
      updatedAt: r.updated_at.slice(0, 10),
      homepage: r.homepage || null,
    }));

    return {
      username: cleanUser,
      publicRepos: userData.public_repos ?? ownRepos.length,
      followers: userData.followers ?? 0,
      languages: languages.length > 0 ? languages : DEFAULT_GITHUB_PULSE.languages,
      recentRepos: recentRepos.length > 0 ? recentRepos : DEFAULT_GITHUB_PULSE.recentRepos,
      source: "live",
    };
  } catch {
    return { ...DEFAULT_GITHUB_PULSE, username: cleanUser };
  }
}
