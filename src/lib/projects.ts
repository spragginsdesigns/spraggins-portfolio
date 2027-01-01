export const scout = {
	site: "https://www.linecrush.com/scout",
	chrome: "https://chromewebstore.google.com/detail/contextpro-scout/banhmnalhanmbhpkdnlfgmndohngbiek",
	firefox: "https://addons.mozilla.org/en-US/firefox/addon/contextpro-scout/"
};

export const projects = {
	linecrush: {
		name: "LineCrush", category: "Sports research", role: "Co-founder & engineer",
		appStoreUrl: "https://apps.apple.com/us/app/linecrush-sports-research/id6774968606",
		playStoreUrl: "https://play.google.com/store/apps/details?id=com.linecrush.android",
		image: "/images/work/editorial-linecrush.webp", href: "/work/linecrush", color: "#57baff", ink: "#043988"
	},
	c2: {
		name: "C2", category: "Engineering fleet", role: "Creator & engineer",
		image: "/images/work/c2/01-overview.png", href: "/work/linecrush#c2-gallery", color: "#69e7fb", ink: "#083844"
	},
	sureword: {
		name: "SureWord", category: "Bible study", role: "Creator & developer",
		appStoreUrl: "https://apps.apple.com/us/app/sureword-ai-bible-study-guide/id6820260211",
		playStoreUrl: "https://play.google.com/store/apps/details?id=com.spragginsdesigns.sureword",
		image: "/images/work/editorial-sureword.webp", href: "/work/sureword", color: "#ffd68d", ink: "#4f3017"
	},
	gunmetal: { name: "Gunmetal Orbit", category: "Space mining", role: "Game developer", image: "/images/games/gunmetal-orbit/screenshot-v2-1.jpg", href: "/games", color: "#ffaf89", ink: "#502b62" },
	tabs: {
		name: "Tab Sweep", category: "Chrome extension", role: "Creator & developer",
		image: "/images/work/tab-sweep-tile.png", banner: "/images/work/tab-sweep.webp",
		href: "/work/independent#tab-sweep",
		sourceUrl: "https://github.com/spragginsdesigns/tab-sweep",
		storeUrl: "https://chromewebstore.google.com/detail/tab-sweep/akmhckjnngnifamllnccppgceofgamlk",
		color: "#dcff00", ink: "#333b09"
	},
	cities: { name: "Two Cities Off Road", category: "Client website", role: "Web developer", image: "/images/work/two-cities-live.webp", href: "/work/independent#client-delivery", color: "#ffb66c", ink: "#843714" },
	gievs: { name: "Gievs", category: "Website delivery", role: "Product engineering", image: "/images/work/gievs-preview.webp", href: "/work/linecrush#founder-operations", color: "#8df7bd", ink: "#134d40" }
};
export type Project = keyof typeof projects;

// Kept separate from the full directory so the deck and case studies only need the marks.
export const projectIcons = {
	"linecrush": "/images/brands/linecrush.webp",
	"sureword": "/images/brands/sureword.webp",
	"gunmetal-orbit": "/images/brands/gunmetal-orbit.webp",
	"c2": "/images/brands/c2.svg",
	"scout": "/images/brands/scout.webp",
	"tab-sweep": "/images/brands/tab-sweep.webp",
	"filesteward": "/images/brands/filesteward.svg",
	"two-cities": "/images/brands/two-cities.webp",
	"savealife": "/images/brands/savealife.webp",
	"gievs": "/images/brands/gievs.webp",
	"uncaged": "/images/brands/github.svg",
	"tty7": "/images/brands/tty7.svg",
	"portfolio-guide": "/favicon.svg",
	"react-steam-deck": { brand: "steamdeck" },
	"perplexity-mcp": { brand: "perplexity" },
	"neon-mcp": "/images/brands/neon.svg",
	"formup": "/images/brands/formup.webp",
	"sideline": "/images/brands/sideline.svg",
	"cut-loose": "/images/brands/cut-loose.webp",
	"seven-days": { brand: "meta" },
	"glovr": "/images/brands/glovr.webp",
	"litrpg": "/images/brands/litrpg.webp",
	"ghostcount": "/images/brands/ghostcount.svg",
	"proof-market": "/images/brands/proof-market.svg",
	"jury-swarm": "/images/brands/jury-swarm.svg",
	"constrong": "/images/brands/constrong.webp",
	"gelateria": "/images/brands/gelateria.webp",
	"hoe-ink": "/images/brands/hoe-ink.png",
	"study-buddy": "/images/brands/study-buddy.webp",
	"clearline": "/images/brands/clearline.svg",
	"docs-digest": "/images/brands/docs-digest.webp",
	"docmagic": "/images/brands/docmagic.webp",
	"prompt-perfector": "/images/brands/prompt-perfector.webp",
	"perplexity-cli": { brand: "perplexity" },
	"treemapmd": "/images/brands/treemapmd.webp",
	"spotlistmd": "/images/brands/spotlistmd.webp",
	"item-icons": { brand: "1password" },
	"bluffstuff": "/images/brands/bluffstuff.webp",
	"security-lab": { brand: "shield" },
	"job-hunter": { brand: "briefcase" },
	"investing-os": { brand: "ledger" },
	"pc-manager": { brand: "desktop" },
	"macbook-manager": { brand: "laptop" }
} as const;

export type ProjectId = keyof typeof projectIcons;
