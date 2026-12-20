"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
	ArrowRight,
	Flag,
	Gamepad2,
	Box,
	Crosshair,
	Layers,
	MonitorCheck,
	Rocket,
	Shield,
	Trophy,
	Waves,
	Users
} from "lucide-react";
import { BrandIcon, StoreBadge } from "@/components/BrandIcon";
import { WorkMark } from "../WorkMarks";
import { ProjectIcon } from "../ProjectIcon";
import { NavigationIcon } from "../NavigationIcon";
import { BackgroundLines } from "@/components/ui/background-lines";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CountUp } from "@/components/ui/count-up";
import { GUNMETAL_ORBIT, STUDIO } from "@/lib/stats";

const GameStores = () => (
	<>
		<StoreBadge href={GUNMETAL_ORBIT.steamUrl} product={GUNMETAL_ORBIT.name} />
		<StoreBadge href={GUNMETAL_ORBIT.appStoreUrl} product={GUNMETAL_ORBIT.name} />
	</>
);

const gameNumbers = [
	{ value: GUNMETAL_ORBIT.weapons, label: "Weapons in the arsenal", icon: Crosshair },
	{ value: GUNMETAL_ORBIT.weaponSlots, label: "Auto-firing slots", icon: Shield },
	{ value: GUNMETAL_ORBIT.steamAchievements, label: "Steam achievements", icon: Trophy }
];

const staticNumbers = [
	{ value: GUNMETAL_ORBIT.campaignWaveRange, label: "Campaign waves by difficulty", icon: Waves },
	{ value: String(GUNMETAL_ORBIT.playablePilots), label: "Playable pilots", icon: Users }
];

const rosterTitles = [
	{
		icon: <Crosshair className="h-5 w-5" />,
		title: "Last Crew: Survival",
		description: "Jay’s space mining and siege defense project, originally called RockHunter."
	},
	{
		icon: <Rocket className="h-5 w-5" />,
		title: "MERIDIAN",
		description: "Jay’s story-driven exploration game aboard a sealed space station."
	},
	{
		icon: <Users className="h-5 w-5" />,
		title: "Web Party Games",
		description:
			"Ringer and PartyPack bring multiplayer games to the browser on LineCrush."
	}
];

const pipelineHighlights = [
	{
		icon: <WorkMark name="Godot" type="technology" />,
		title: "Agent-controlled Godot",
		description: "Agents operate the editor: scenes, scripts, captures, playtests."
	},
	{
		icon: <Box className="h-5 w-5" />,
		title: "AI asset pipeline",
		description: "Generated concepts, rigged 3D models, UI art, and authored audio."
	},
	{
		icon: <MonitorCheck className="h-5 w-5" />,
		title: "Headless QA",
		description: "Automated tests, captures, and repeatable native exports."
	},
	{
		icon: <Layers className="h-5 w-5" />,
		title: "Human product taste",
		description: "Every gameplay, feel, and art-direction call stays human."
	}
];

const GamesShowcase: React.FC = () => {
	return (
		<div className="bg-background text-foreground">
			{/* Studio hero */}
			<BackgroundLines
				className="relative flex min-h-[70vh] w-full items-center justify-center overflow-hidden pt-14"
				svgOptions={{ duration: 12 }}
			>
				<div className="container relative z-20 mx-auto px-4 py-16 text-center">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6 }}
					>
						<Badge className="mb-6 border-primary/30 bg-primary/15 px-4 py-1.5 text-sm text-primary">
							<span className="mr-2"><BrandIcon href={STUDIO.url} size={22} /></span>
							{STUDIO.name} - {STUDIO.location}
						</Badge>
						<h1 className="mx-auto mb-5 max-w-3xl font-heading text-4xl font-bold leading-tight sm:text-5xl md:text-6xl">
							<span className=" text-primary">
								{STUDIO.motto}
							</span>
						</h1>
						<p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
							Jay and I run LineCrush Games in Fresno. I built Gunmetal Orbit around
							the controls on my Steam Deck, then brought it to iPhone and iPad.
						</p>
						<div className="flex flex-wrap items-center justify-center gap-4">
							<GameStores />
							<a
								href={STUDIO.url}
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-border/60 bg-card/60 px-7 py-3 text-base font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-primary/50"
							>
								<BrandIcon href={STUDIO.url} size={22} />
								games.linecrush.com
								<ArrowRight className="h-4 w-4" />
							</a>
						</div>
					</motion.div>
				</div>
			</BackgroundLines>

			{/* Gunmetal Orbit flagship */}
			<section id="gunmetal-orbit" className="px-4 py-16 md:py-20">
				<div className="container mx-auto max-w-6xl">
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						whileInView={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6 }}
						viewport={{ once: true }}
					>
						<Card className="overflow-hidden border-primary/25 bg-gradient-to-br from-card via-card to-primary/25">
							<div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
								<div className="flex flex-col justify-center">
									<div className="mb-4 flex flex-wrap items-center gap-2">
										<Badge className="gap-1.5 border-primary/30 bg-primary/15 text-primary">
											<Flag size={14} aria-hidden="true" />Flagship
										</Badge>
										<Badge
											variant="outline"
											className="gap-1.5 border-primary/40 text-primary [--mark-size:.92rem]"
										>
											<WorkMark name="Steam" type="action" />Steam · {GUNMETAL_ORBIT.releaseDateDisplay}
										</Badge>
										<Badge
											variant="outline"
											className="gap-1.5 border-primary/40 text-primary [--mark-size:.92rem]"
										>
											<WorkMark name="App Store" type="action" />iPhone and iPad
										</Badge>
									</div>
									<h2 className="mb-3 flex items-center gap-3 font-heading text-3xl font-bold text-primary [--project-icon-size:2.75rem] sm:text-4xl md:text-5xl">
										<ProjectIcon id="gunmetal-orbit" />{GUNMETAL_ORBIT.name}
									</h2>
									<p className="mb-4 text-sm font-medium uppercase tracking-[0.16em] text-primary/80">
										{GUNMETAL_ORBIT.genre}
									</p>
									<p className="mb-5 text-base leading-relaxed text-muted-foreground md:text-lg">
										Pilot an exosuit with {GUNMETAL_ORBIT.weaponSlots} auto-firing
										weapon mounts drawn from a {GUNMETAL_ORBIT.weapons}-weapon
										arsenal. Mine ore while you fight, bank it at the dock,
										and use it to improve your station and loadout. Choose from{" "}
										{GUNMETAL_ORBIT.playablePilots} pilots and take on a boss every five waves.
									</p>
									<blockquote className="mb-6 border-l-2 border-primary/50 pl-4 text-lg font-medium italic text-foreground/90">
										&ldquo;{GUNMETAL_ORBIT.tagline}&rdquo;
									</blockquote>
									<div className="flex flex-wrap gap-3">
										<GameStores />
									</div>
								</div>

								<div className="flex flex-col justify-center gap-4">
									<div className="relative">
										<div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary/20 to-primary/20 blur-3xl" />
										<Image
											src="/images/games/gunmetal-orbit/capsule-release.jpg"
											alt={`${GUNMETAL_ORBIT.name} key art - an armored exosuit with multiple weapon mounts against an asteroid field`}
											width={616}
											height={353}
											className="relative h-auto w-full rounded-xl border border-border/50 shadow-2xl"
											priority
										/>
									</div>
									<div className="grid grid-cols-3 gap-3">
										{[1, 2, 3].map((n) => (
											<Image
												key={n}
												src={`/images/games/gunmetal-orbit/screenshot-v2-${n}.jpg`}
												alt={`${GUNMETAL_ORBIT.name} gameplay screenshot ${n}`}
												width={1280}
												height={720}
												sizes="(max-width: 1024px) 33vw, 220px"
												className="h-auto w-full rounded-lg border border-border/40"
											/>
										))}
									</div>
								</div>
							</div>
						</Card>
					</motion.div>

					{/* By the numbers */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.1 }}
						viewport={{ once: true }}
						className="mt-8"
					>
						<Card className="border-border/50 bg-card/30 backdrop-blur-sm">
							<div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 px-6 py-8">
								{gameNumbers.map((stat) => (
									<div key={stat.label} className="text-center">
										<div className="text-3xl font-bold text-primary md:text-4xl">
											<CountUp end={stat.value} />
										</div>
										<div className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
											<stat.icon size={15} aria-hidden="true" />{stat.label}
										</div>
									</div>
								))}
								{staticNumbers.map((stat) => (
									<div key={stat.label} className="text-center">
										<div className="text-3xl font-bold text-primary md:text-4xl">
											{stat.value}
										</div>
										<div className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
											<stat.icon size={15} aria-hidden="true" />{stat.label}
										</div>
									</div>
								))}
							</div>
						</Card>
					</motion.div>
				</div>
			</section>

			{/* Built on Deck */}
			<section id="controls" className="px-4 py-12 md:py-16">
				<div className="container mx-auto max-w-6xl">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
						viewport={{ once: true }}
						className="mb-10 text-center"
					>
						<h2 className="mb-4 font-heading text-3xl font-bold md:text-4xl">
							From a controller to <span className="text-primary">a touchscreen</span>
						</h2>
						<p className="mx-auto max-w-2xl text-muted-foreground md:text-lg">
							{GUNMETAL_ORBIT.name} was built in {GUNMETAL_ORBIT.engine} for the Steam Deck&apos;s{" "}
							{GUNMETAL_ORBIT.deckResolution} screen. On iPhone and iPad you drag to fly and tap Dash,
							Ultimate or Tether. Switching apps pauses the wave and saves the run.
						</p>
					</motion.div>

					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{pipelineHighlights.map((item, index) => (
							<motion.div
								key={item.title}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.4, delay: index * 0.08 }}
								viewport={{ once: true }}
							>
								<Card className="h-full border-border/50 bg-card/40 p-5">
									<div className="mb-3 w-fit rounded-lg bg-primary/10 p-2 text-primary">
										{item.icon}
									</div>
									<div className="font-semibold">{item.title}</div>
									<div className="mt-1 text-sm leading-relaxed text-muted-foreground">
										{item.description}
									</div>
								</Card>
							</motion.div>
						))}
					</div>

					<motion.div
						initial={{ opacity: 0 }}
						whileInView={{ opacity: 1 }}
						transition={{ duration: 0.5, delay: 0.2 }}
						viewport={{ once: true }}
						className="mt-8 text-center"
					>
						<Link
							href="/blog/2026-07-12-from-godot-project-to-steam-deck-in-one-day"
							className="inline-flex items-center gap-2 text-primary hover:underline"
						>
							<WorkMark name="Godot" type="technology" />From Godot Project to Steam Deck in One Day
							<ArrowRight className="h-4 w-4" />
						</Link>
					</motion.div>
				</div>
			</section>

			<section className="mx-auto max-w-6xl px-4 py-12" id="glovr" aria-labelledby="glovr-title">
				<article className="grid items-center gap-7 overflow-hidden rounded-2xl border border-border bg-card/30 md:grid-cols-[1.2fr_1fr]">
					<figure>
						<Image src={STUDIO.glovr.image} width={1920} height={1080}
							sizes="(max-width: 768px) 96vw, 590px" className="h-auto w-full"
							alt="Colored fingertip lights above a festival stage in GLOVR" />
						<figcaption className="px-5 py-3 text-xs text-muted-foreground">Desktop preview with simulated hands</figcaption>
					</figure>
					<div className="px-5 pb-6 md:py-8 md:pl-0 md:pr-8">
						<p className="text-sm font-semibold text-primary">Studio preview · Meta Quest 3 and 3S</p>
						<h2 id="glovr-title" className="my-3 flex items-center gap-3 font-heading text-4xl font-bold [--project-icon-size:2.5rem]"><ProjectIcon id="glovr" />GLOVR</h2>
						<p className="leading-relaxed text-muted-foreground">
							Jay’s VR competition entry puts an LED on each fingertip. Follow the ghost hands
							in slow motion to learn a trick, then perform it on a festival stage without controllers.
						</p>
						<div className="mt-4 flex flex-wrap gap-x-6 text-sm font-semibold text-primary">
							<a className="inline-flex min-h-11 items-center gap-2 hover:underline" href={STUDIO.glovr.url}><Gamepad2 size={17} aria-hidden="true" />Explore GLOVR</a>
							<a className="inline-flex min-h-11 items-center gap-2 hover:underline" href={STUDIO.glovr.video}><WorkMark name="Watch demo" type="action" />Watch the demo</a>
						</div>
					</div>
				</article>
			</section>

			{/* Roster */}
			<section id="roster" className="px-4 py-12 md:py-16">
				<div className="container mx-auto max-w-6xl">
					<motion.h2
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
						viewport={{ once: true }}
						className="mb-8 text-center font-heading text-3xl font-bold md:text-4xl"
					>
						Other studio projects
					</motion.h2>
					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						{rosterTitles.map((title, index) => (
							<motion.div
								key={title.title}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.4, delay: index * 0.06 }}
								viewport={{ once: true }}
							>
								<Card className="group h-full border-border/40 bg-card/30 p-5 transition-colors hover:border-primary/30">
									<div className="mb-3 flex items-center gap-3">
										<div className="rounded-lg bg-primary/10 p-2 text-primary">
											{title.icon}
										</div>
										<h3 className="font-semibold group-hover:text-primary">
											{title.title}
										</h3>
									</div>
									<p className="text-sm leading-relaxed text-muted-foreground">
										{title.description}
									</p>
								</Card>
							</motion.div>
						))}
					</div>
				</div>
			</section>

			{/* Closing CTA */}
			<section id="play" className="px-4 py-16 md:py-20">
				<div className="container mx-auto max-w-4xl">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5 }}
						viewport={{ once: true }}
						className="relative"
					>
						<div className="absolute -inset-1 rounded-2xl bg-primary/15 blur-xl opacity-60" />
						<Card className="relative border-primary/20 bg-card/60 p-8 text-center md:p-12">
							<h2 className="mb-3 font-heading text-3xl font-bold md:text-4xl">
								Play <span className="text-primary">{GUNMETAL_ORBIT.name}</span>
							</h2>
							<p className="mx-auto mb-8 max-w-xl text-muted-foreground md:text-lg">
								Steam for Windows, Linux, Steam Deck and Apple silicon Macs.
								The App Store for iPhone and iPad. Each store shows the current price in your region.
							</p>
							<div className="flex flex-wrap items-center justify-center gap-4">
								<GameStores />
								<Link
									href="/work"
									className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-border/60 bg-card/60 px-7 py-3 text-base font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:border-primary/50"
								>
									<NavigationIcon href="/work" />See the rest of my work
									<ArrowRight className="h-4 w-4" />
								</Link>
							</div>
						</Card>
					</motion.div>
				</div>
			</section>
		</div>
	);
};

export default GamesShowcase;
