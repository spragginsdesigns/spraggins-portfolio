import {
	FaStar,
	FaCodeBranch,
	FaExclamationCircle,
	FaUserFriends,
	FaBook
} from "react-icons/fa";
import Image from "next/image";
import { BrandIcon } from "@/components/BrandIcon";
import { ProjectIcon } from "./ProjectIcon";
import type { ProjectId } from "@/lib/projects";
import { formatDate } from "@/lib/format-date";
import { getGitHubShowcase } from "@/lib/github-showcase";

const repoIcons: Record<string, ProjectId> = {
	"tab-sweep": "tab-sweep",
	"item-icons-for-1password": "item-icons",
	"filesteward-ai-releases": "filesteward",
	"perplexity-mcp-server": "perplexity-mcp",
	sideline: "sideline",
	"neon-pg-mcp-server": "neon-mcp",
	ghostcount: "ghostcount",
	"react-steam-deck": "react-steam-deck",
	"spraggins-portfolio": "portfolio-guide"
};

export default async function GitHubShowcase() {
	const { user, repos, updatedAt } = await getGitHubShowcase();

	return (
		<section id="github" className="bg-background text-foreground py-20">
			<div className="container mx-auto px-4">
				<h2 className="text-4xl font-bold mb-3 text-center">
					My GitHub Activity
				</h2>
				<p className="mb-12 text-center text-sm text-muted-foreground">
					Repository stats updated <time dateTime={updatedAt}>{formatDate(updatedAt, "short")}</time>
				</p>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					<div className="bg-card/50 backdrop-blur-sm border border-border/50 p-6 rounded-lg shadow-xl md:col-span-2 lg:col-span-1">
						<div className="flex flex-col items-center mb-6">
							<Image
								src={user.avatar_url}
								alt="GitHub Avatar"
								width={120}
								height={120}
								className="rounded-full mb-4"
							/>
							<h3 className="text-2xl font-bold">{user.name}</h3>
							<a className="inline-flex items-center gap-2 text-primary text-lg hover:underline" href={`https://github.com/${user.login}`}><BrandIcon href="https://github.com" size={18} />@{user.login}</a>
						</div>
						<p className="mb-6 text-center">{user.bio}</p>
						<div className="grid grid-cols-3 gap-4 text-center mb-6">
							<div>
								<FaUserFriends className="inline-block text-2xl text-primary mb-2" />
								<p className="font-bold">{user.followers}</p>
								<p className="text-sm">Followers</p>
							</div>
							<div>
								<FaUserFriends className="inline-block text-2xl text-primary mb-2" />
								<p className="font-bold">{user.following}</p>
								<p className="text-sm">Following</p>
							</div>
							<div>
								<FaBook className="inline-block text-2xl text-primary mb-2" />
								<p className="font-bold">{user.public_repos}</p>
								<p className="text-sm">Repositories</p>
							</div>
						</div>
					</div>
					<div className="min-w-0 bg-card/50 backdrop-blur-sm border border-border/50 p-6 rounded-lg shadow-xl md:col-span-2">
						<h4 id="contributions" className="text-xl font-semibold mb-4 text-center">Contribution Activity</h4>
						<div className="overflow-x-auto">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src="https://ghchart.rshah.org/26a641/spragginsdesigns"
								alt="GitHub contribution graph for spragginsdesigns"
								width={720}
								height={112}
								className="w-full h-auto min-w-[640px]"
								loading="lazy"
							/>
						</div>
					</div>
					{repos.map((repo) => (
						<div
							key={repo.name}
							className="bg-card/50 backdrop-blur-sm border border-border/50 p-6 rounded-lg shadow-xl"
						>
							<h4 className="mb-3 flex items-center gap-3 text-lg font-semibold [--project-icon-size:2.15rem]">
								{repoIcons[repo.name] ? <ProjectIcon id={repoIcons[repo.name]} /> : <BrandIcon href="https://github.com" />}
								<span className="min-w-0 [overflow-wrap:anywhere]">{repo.name}</span>
							</h4>
							<p className="text-sm text-muted-foreground mb-4 line-clamp-3">
								{repo.description || "No description available"}
							</p>
							<div className="flex justify-between text-sm mb-4">
								<span className="flex items-center">
									<FaStar className="mr-1 text-yellow-500" />
									{repo.stargazers_count}
								</span>
								<span className="flex items-center">
									<FaCodeBranch className="mr-1 text-green-500" />
									{repo.forks_count}
								</span>
								<span className="flex items-center">
									<FaExclamationCircle className="mr-1 text-red-500" />
									{repo.open_issues_count}
								</span>
							</div>
							<a
								href={`https://github.com/${user.login}/${repo.name}`}
								aria-label={`View ${repo.name} on GitHub`}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center text-primary hover:underline"
							>
								<BrandIcon href="https://github.com" size={16} /> View Repository
							</a>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
