export type Activity = { days: { date: string; commits: number }[]; last: string };

const API = "https://api.github.com/repos/prashant-aditya/Sift/commits?per_page=100&sha=";

/**
 * Sift's ten most recent days with commits, oldest first.
 * When GitHub can't be reached, the hourly refresh throws, so Next.js keeps serving the last good page.
 * A build or dev server has no earlier page to keep, so there it returns null.
 */
export async function siftActivity(): Promise<Activity | null> {
  try {
    const branches = await Promise.all(
      ["backend", "frontend"].map(async (branch) => {
        const res = await fetch(API + branch, {
          headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site" },
          signal: AbortSignal.timeout(5000),
          next: { revalidate: 3600 },
        });
        if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
        return (await res.json()) as { sha: string; commit: { author: { date: string } } }[];
      }),
    );
    // Both branches share early history, so count each commit once.
    const dates = new Map(branches.flat().map((c) => [c.sha, c.commit.author.date.slice(0, 10)]));
    const perDay = new Map<string, number>();
    for (const date of dates.values()) perDay.set(date, (perDay.get(date) ?? 0) + 1);
    const days = [...perDay].sort(([a], [b]) => a.localeCompare(b)).slice(-10).map(([date, commits]) => ({ date, commits }));
    return days.length ? { days, last: days[days.length - 1].date } : null;
  } catch (error) {
    const refreshing = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
    if (refreshing) throw error;
    console.error("GitHub activity unavailable:", error);
    return null;
  }
}
