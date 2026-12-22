"use client";

import React from "react";
import { motion } from "framer-motion";
import {
	Brain,
	Server,
	Layers,
	Cloud,
	Users,
	Database,
	Code2,
	Cpu,
	GitBranch,
	Bot,
	Route,
	PanelsTopLeft,
	Gamepad2,
	CalendarDays,
	type LucideIcon,
	Zap
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { SiWakatime } from "react-icons/si";
import { TechnologyList } from "@/components/WorkMarks";
import { FMT } from "@/lib/stats";
import { slugifyHeading } from "@/lib/article-headings";

interface ExpertiseCardProps {
	icon: React.ReactNode;
	title: string;
	description: string;
	skills: string[];
	index: number;
	className?: string;
}

const ExpertiseCard: React.FC<ExpertiseCardProps> = ({
	icon,
	title,
	description,
	skills,
	index,
	className = ""
}) => {
	return (
		<motion.div
			id={slugifyHeading(title)}
			initial={{ opacity: 0, y: 20 }}
			whileInView={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, delay: index * 0.1 }}
			viewport={{ once: true }}
			className={className}
		>
			<Card className="relative h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 group overflow-hidden">
				<div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
				<div className="p-6 relative z-10">
					<div className="flex items-center gap-3 mb-4">
						<div className="p-2.5 rounded-lg bg-primary/10 text-primary" aria-hidden="true">
							{icon}
						</div>
						<h3 className="text-xl font-bold text-foreground">{title}</h3>
					</div>
					<p className="text-muted-foreground mb-4 text-sm leading-relaxed">
						{description}
					</p>
					<TechnologyList items={skills} label={title + " skills"} />
				</div>
			</Card>
		</motion.div>
	);
};

const StatCard: React.FC<{
	value: string;
	label: string;
	icon: LucideIcon;
	index: number;
}> = ({ value, label, icon: Icon, index }) => (
	<motion.div
		initial={{ opacity: 0, scale: 0.9 }}
		whileInView={{ opacity: 1, scale: 1 }}
		transition={{ duration: 0.4, delay: index * 0.1 }}
		viewport={{ once: true }}
		className="text-center py-4 px-2"
	>
		<div className="text-3xl md:text-4xl font-bold text-primary mb-1">{value}</div>
		<div className="inline-flex items-center justify-center gap-1.5 text-xs leading-tight text-muted-foreground lg:text-sm">
			<Icon aria-hidden="true" size={15} className="shrink-0 text-primary/80" />
			<span className="text-balance text-left">{label}</span>
		</div>
	</motion.div>
);

const coreStack = [
	{ title: "Frontend", icon: Code2, items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "shadcn/ui"] },
	{ title: "Backend", icon: Server, items: ["Python", "Node.js", "PostgreSQL", "Redis"] },
	{ title: "AI/ML", icon: Zap, items: ["OpenAI", "Anthropic", "Gemini", "Perplexity", "MCP", "WebMCP"] },
	{ title: "Infrastructure", icon: GitBranch, items: ["AWS", "Vercel", "Ubuntu VPS", "Docker"] }
];

const Expertise: React.FC = () => {
	const expertiseAreas = [
		{
			icon: <Brain className="w-5 h-5" />,
			title: "Agentic AI Engineering",
			description:
				"I built LineCrush's coding-agent platform, with crash recovery and release checks. On this site, a browser agent can find my SwiftUI work and open the example you want to see.",
			skills: ["Codex", "Claude", "OpenAI", "Gemini", "Perplexity", "MCP", "WebMCP"]
		},
		{
			icon: <Layers className="w-5 h-5" />,
			title: "Full-Stack Architecture",
			description:
				`I started the LineCrush codebase and grew it with Jay and the fleet. Our web app includes ${FMT.tsxModules} TSX modules and ${FMT.apiHandlers} App Router API handlers.`,
			skills: ["Next.js 15", "React", "TypeScript", "Python", "SwiftUI", "Kotlin", "PostgreSQL"]
		},
		{
			icon: <Cpu className="w-5 h-5" />,
			title: "System Design",
			description:
				`I built real-time updates and scheduled Python jobs backed by PostgreSQL and Redis. Our migrations span ${FMT.postgresTables} table names.`,
			skills: ["Redis", "PostgreSQL", "Real-time Systems", "Caching", "Data Pipelines"]
		},
		{
			icon: <Cloud className="w-5 h-5" />,
			title: "DevOps & Infrastructure",
			description:
				"Managing Ubuntu VPS with automated deployments, Vercel edge functions, AWS services, and production monitoring for 24/7 operations.",
			skills: ["AWS S3", "AWS SES", "CloudFront", "Ubuntu VPS", "Vercel", "Docker", "CI/CD"]
		},
		{
			icon: <Users className="w-5 h-5" />,
			title: "Technical Leadership",
			description:
				"I joined LineCrush as Senior Software Engineer, became CTO and stayed hands-on. I set technical direction, turned product decisions into architecture and defined how changes get tested and released.",
			skills: ["Architecture", "Product Strategy", "Agent Operations", "Code Review"]
		},
		{
			icon: <Database className="w-5 h-5" />,
			title: "Data Engineering",
			description:
				"Built web scrapers for YouTube, podcasts, news, and social media. Real-time NLP analysis and automated data processing pipelines.",
			skills: ["Web Scraping", "ETL", "NLP", "Automation", "Cron Jobs"]
		}
	];

	const stats = [
		{ value: FMT.postgresTables, label: "Tables in Migrations", icon: Database },
		{ value: FMT.agentSkills, label: "Agent Skills", icon: Bot },
		{ value: FMT.apiHandlers, label: "App Router Handlers", icon: Route },
		{ value: FMT.productClients, label: "Product Clients", icon: PanelsTopLeft },
		{ value: FMT.gameBuilds, label: "Shipped Game Builds", icon: Gamepad2 },
		{ value: FMT.yearsInProduction, label: "Years in Production", icon: CalendarDays }
	];

	return (
		<section id="expertise" className="bg-background text-foreground py-20">
			<div className="container mx-auto px-4">
				<motion.div
					initial={{ opacity: 0, y: -20 }}
					whileInView={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
					viewport={{ once: true }}
					className="text-center mb-16"
				>
					<h2 className="text-4xl md:text-5xl font-heading font-bold mb-4">
						Expertise & Impact
					</h2>
					<p className="text-muted-foreground max-w-2xl mx-auto text-lg">
						LineCrush totals include work by Jay, the engineering fleet and me. Repository snapshot as of {FMT.repoDate}.
					</p>
				</motion.div>

				{/* Stats Row */}
				<motion.div
					id="stats"
					initial={{ opacity: 0 }}
					whileInView={{ opacity: 1 }}
					transition={{ duration: 0.5 }}
					viewport={{ once: true }}
					className="mb-16"
				>
					<Card className="bg-card/30 backdrop-blur-sm border-border/50">
						<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-2 py-2">
							{stats.map((stat, index) => (
								<StatCard key={index} {...stat} index={index} />
							))}
						</div>
					</Card>
				</motion.div>

				{/* Bento Grid */}
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
					{expertiseAreas.map((area, index) => (
						<ExpertiseCard key={index} {...area} index={index} />
					))}
				</div>

				{/* Coding Activity Section */}
				<motion.div
					id="coding-activity"
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5, delay: 0.2 }}
					viewport={{ once: true }}
					className="mt-16"
				>
					<Card className="bg-card/30 backdrop-blur-sm border-border/50 p-5 sm:p-8">
						<h3 className="flex items-center justify-center gap-2 text-2xl font-bold text-center mb-2"><SiWakatime aria-hidden="true" />Coding Activity</h3>
						<p className="text-muted-foreground text-center text-sm mb-6">
							Live coding stats tracked by WakaTime
						</p>
						<div className="flex flex-col items-center gap-6">
							<div className="w-full max-w-3xl overflow-x-auto rounded-lg">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src="https://wakatime.com/share/@spragginsdesigns/a74426a6-3db3-4e39-8a39-4bc017b18ed8.svg"
									alt="WakaTime coding activity bar chart"
									width={800}
									height={360}
									className="w-full h-auto min-w-[560px]"
									loading="lazy"
								/>
							</div>
							<div className="w-full max-w-3xl overflow-x-auto rounded-lg">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src="https://wakatime.com/share/@spragginsdesigns/81a9f812-1214-4bca-a52b-9e69e891c8c7.svg"
									alt="WakaTime coding activity heatmap"
									width={800}
									height={260}
									className="w-full h-auto min-w-[560px]"
									loading="lazy"
								/>
							</div>
							<a
								href="https://wakatime.com/badge/github/spragginsdesigns/Context-Pro-AI"
								target="_blank"
								rel="noopener noreferrer"
							>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src="https://wakatime.com/badge/github/spragginsdesigns/Context-Pro-AI.svg"
									alt="WakaTime badge for LineCrush"
									loading="lazy"
								/>
							</a>
						</div>
					</Card>
				</motion.div>

				{/* Tech Stack Section */}
				<motion.div
					id="tech-stack"
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5, delay: 0.3 }}
					viewport={{ once: true }}
					className="mt-16"
				>
					<Card className="bg-card/30 backdrop-blur-sm border-border/50 p-5 sm:p-8">
						<h3 className="text-2xl font-bold text-center mb-8">Core Tech Stack</h3>
						<div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
							{coreStack.map(({ title, icon: Icon, items }) => (
								<div key={title} className="text-center">
									<h4 className="mb-4 flex items-center justify-center gap-2 font-semibold">
										<Icon size={19} aria-hidden="true" className="text-primary" />{title}
									</h4>
									<TechnologyList items={items} label={title + " technologies"} />
								</div>
							))}
						</div>
					</Card>
				</motion.div>
			</div>
		</section>
	);
};

export default Expertise;
