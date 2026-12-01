import { unstable_cache } from "next/cache";
import snapshot from "@/data/github-showcase.json";
import { githubFetch, GITHUB_USER } from "@/lib/github-fetch";

// The bundled snapshot also defines the curated repositories and their display order.
const featuredRepos = snapshot.repos.map((repo) => repo.name);

async function readProfile() {
	const response = await githubFetch(`https://api.github.com/users/${GITHUB_USER}`);
	if (!response.ok) throw new Error(`GitHub profile returned ${response.status}`);
	const { login, name, avatar_url, bio, followers, following, public_repos } = await response.json();
	if (login !== GITHUB_USER || typeof avatar_url !== "string" || ![followers, following, public_repos].every(Number.isInteger)) {
		throw new Error("Incomplete GitHub profile");
	}
	return { login, name: name ?? login, avatar_url, bio: bio ?? "", followers, following, public_repos };
}

async function readRepo(name: string) {
	const response = await githubFetch(`https://api.github.com/repos/${GITHUB_USER}/${name}`);
	if (response.status === 404 || response.status === 410) return null;
	if (!response.ok) throw new Error(`GitHub repository returned ${response.status}`);
	const repo = await response.json();
	if (repo.private === true || repo.visibility === "private" || repo.visibility === "internal") return null;
	if (repo.private !== false || repo.visibility !== "public") throw new Error("Missing GitHub visibility");
	if (typeof repo.owner?.login !== "string" || typeof repo.name !== "string") throw new Error("Missing GitHub repository identity");
	if (repo.owner.login.toLowerCase() !== GITHUB_USER || repo.name !== name) return null;
	const { description, stargazers_count, forks_count, open_issues_count } = repo;
	if (![stargazers_count, forks_count, open_issues_count].every(Number.isInteger)) throw new Error("Incomplete GitHub repository");
	return { name, description: description ?? "", stargazers_count, forks_count, open_issues_count };
}

// A failed refresh must reject here so Next keeps the previous successful result.
const cachedShowcase = unstable_cache(async (names: string[]): Promise<typeof snapshot> => {
	const [user, results] = await Promise.all([readProfile(), Promise.all(names.map(readRepo))]);
	return { user, repos: results.filter((repo) => repo !== null), updatedAt: new Date().toISOString() };
}, ["github-showcase-v1", GITHUB_USER], { revalidate: 1800 });

export async function getGitHubShowcase(): Promise<typeof snapshot> {
	try {
		return await cachedShowcase(featuredRepos);
	} catch {
		// A first build or a cold region can be rate-limited before it has a cached success.
		return snapshot;
	}
}
