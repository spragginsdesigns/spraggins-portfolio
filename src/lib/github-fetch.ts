export const GITHUB_USER = "spragginsdesigns";

// Set once GitHub rejects the configured token, so later calls skip it.
let githubTokenRejected = false;

/** GitHub GET that falls back to anonymous access when the token is expired. */
export async function githubFetch(url: string, signal?: AbortSignal, accept = "application/vnd.github+json"): Promise<Response> {
	const token = githubTokenRejected ? undefined : process.env.GITHUB_TOKEN;
	const headers: Record<string, string> = { Accept: accept, "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "portfolio-agent" };
	const timed = () => {
		const timeout = AbortSignal.timeout(6_000);
		return signal ? AbortSignal.any([signal, timeout]) : timeout;
	};
	const response = await fetch(url, { headers: token ? { ...headers, Authorization: `Bearer ${token}` } : headers, signal: timed() });
	if (response.status !== 401 || !token) return response;
	await response.body?.cancel();
	githubTokenRejected = true;
	return fetch(url, { headers, signal: timed() });
}
