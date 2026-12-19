export const projects = {
	linecrush: { name: "LineCrush", category: "Sports research", role: "Co-founder & CTO", image: "/images/work/editorial-linecrush.webp", href: "/work/linecrush", color: "#57baff", ink: "#043988" },
	sureword: { name: "SureWord", category: "Bible study", role: "Creator & developer", image: "/images/work/editorial-sureword.webp", href: "/work/sureword", color: "#ffd68d", ink: "#4f3017" },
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
