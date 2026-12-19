// Canonical LineCrush / portfolio stats - single source of truth.
// Fleet numbers measured 2026-12-19 against the fleet job ledger. Repository
// numbers measured 2026-12-19 against the LineCrush monorepo's main branch:
// commits reachable from main (calendar year in Pacific time), App Router route.ts files, shared agent skill
// definitions, frontend .tsx files, and tables created by the migration
// files (a floor, not a count of live tables).
// Update here first; prose files (llms.txt, README.md, CLAUDE.md, AGENTS.md)
// must be kept in sync manually.

export const STATS = {
	// Public repository badge on Dec 19, 2026, rounded down to whole hours.
	lineCrushEditorHours: 2289,
	// July 5 Godot project and playable build to the September 10 Steam release.
	firstGameToSteamDays: 67,
	verifiedDate: "2026-12-19",
	repoMeasuredDate: "2026-12-19",
	monorepoCommitsExact: 45873,
	monorepoCommits2026: 28618,
	apiHandlers: 739,
	agentSkills: 70,
	tsxModules: 2493,
	productClients: 4,
	sports: 14,
	postgresTables: 500,
	llmProviders: 5,
	fleet: {
		since: "June 23, 2026",
		completedJobs: 15348,
		completionPct: 92,
		issuesPerDay: 37,
		jobsWithCommitLinks: 11791
	}
} as const;

// Pre-formatted strings, safe to interpolate into terminal ASCII art and prose.
const count = (n: number) => n.toLocaleString("en-US");
const commitThousands = Math.floor(STATS.monorepoCommitsExact / 1000);
const snapshotDate = (date: string) => new Date(date).toLocaleDateString("en-US", {
	month: "long", day: "numeric", year: "numeric", timeZone: "UTC"
});

export const FMT = {
	fleetDate: snapshotDate(STATS.verifiedDate),
	repoDate: snapshotDate(STATS.repoMeasuredDate),
	commits: `${count(commitThousands * 1000)}+`,
	commitsCompact: `${commitThousands}K+`,
	commitsExact: count(STATS.monorepoCommitsExact),
	commits2026: count(STATS.monorepoCommits2026),
	apiHandlers: count(STATS.apiHandlers),
	agentSkills: count(STATS.agentSkills),
	tsxModules: count(STATS.tsxModules),
	productClients: count(STATS.productClients),
	sports: `${STATS.sports}+`,
	postgresTables: `${STATS.postgresTables}+`,
	llmProviders: count(STATS.llmProviders),
	yearsInProduction: "2+",
	gameBuilds: "3+",
	fleetCompletedJobs: STATS.fleet.completedJobs.toLocaleString("en-US"),
	fleetCompletion: `${STATS.fleet.completionPct}%`,
	fleetPerDay: `~${STATS.fleet.issuesPerDay}`,
	fleetJobsWithCommitLinks: STATS.fleet.jobsWithCommitLinks.toLocaleString("en-US"),
	fleetSince: STATS.fleet.since
} as const;

export const GUNMETAL_ORBIT = {
	name: "Gunmetal Orbit",
	tagline: "Built on Deck. Unleashed on PC.",
	genre: "Space-mining arena roguelite",
	steamAppId: 4975430,
	steamUrl: "https://store.steampowered.com/app/4975430",
	appStoreUrl: "https://apps.apple.com/app/id6835639113",
	appStoreRelease: "November 30, 2026",
	changelog: "https://games.linecrush.com/gunmetal-orbit/changelog",
	releaseDate: "2026-09-10",
	releaseDateDisplay: "September 10, 2026",
	price: "$4.99",
	engine: "Godot 4.7",
	weapons: 28,
	weaponSlots: 6,
	campaignWaveRange: "10 to 30",
	playablePilots: 12,
	steamAchievements: 34,
	deckResolution: "1280×800"
} as const;

export const STUDIO = {
	name: "LineCrush Games",
	url: "https://games.linecrush.com",
	motto: "Small crew. Massive games.",
	location: "Fresno, CA",
	crew: ["Austin", "Jay"],
	glovr: {
		url: "https://games.linecrush.com/glovr",
		video: "https://www.youtube.com/watch?v=vCYqhQ7CW_4",
		image: "/images/games/glovr-preview.webp"
	},
	otherTitles: ["Last Crew: Survival", "MERIDIAN", "GLOVR"],
	webPartyGames: ["Ringer", "PartyPack"]
} as const;
