import Image from "next/image";
import { Braces, Globe, History } from "lucide-react";
import { projectIcons } from "@/lib/projects";
import { NavigationIcon } from "./NavigationIcon";

const hostIcons: Record<string, string> = {
	"linecrush.com": projectIcons.linecrush,
	"games.linecrush.com": "/images/brands/studio.webp",
	"sureword.app": projectIcons.sureword,
	"twocitiesoffroad.com": projectIcons["two-cities"],
	"hoeink.vercel.app": projectIcons["hoe-ink"],
	"gievs.com": projectIcons.gievs,
	"constrong.vercel.app": projectIcons.constrong,
	"soccer-team-management-umber.vercel.app": projectIcons.formup,
	"bluffstuff.vercel.app": projectIcons.bluffstuff,
	"ai-docs-digest.vercel.app": projectIcons["docs-digest"],
	"filesteward-ai.vercel.app": "/images/tech/android.svg",
	"store.steampowered.com": "/images/brands/steam.ico",
	"spragginsdesigns.itch.io": "/images/brands/itch-icon.svg",
	"itch.io": "/images/brands/itch-icon.svg",
	"github.com": "/images/brands/github.svg",
	"linkedin.com": "/images/brands/linkedin.ico",
	"gitwork.dev": "/images/brands/gitwork.svg",
	"twitter.com": "/images/brands/x.png",
	"x.com": "/images/brands/x.png",
	"npmjs.com": "/images/tech/npm.svg",
	"chatgpt.com": "/images/brands/chatgpt.svg",
	"google.com": "/images/brands/google.ico",
	"share.google": "/images/brands/google.ico",
	"chromewebstore.google.com": "/images/tech/chrome.svg",
	"addons.mozilla.org": "/images/tech/firefox.svg",
	"apps.apple.com": "/images/tech/app-store.svg",
	"play.google.com": "/images/tech/google-play.svg",
	"youtube.com": "/images/tech/youtube.svg",
	"youtu.be": "/images/tech/youtube.svg"
};

const projectLinks: Record<string, string> = {
	"/work/linecrush": projectIcons.linecrush,
	"/work/linecrush#c2": projectIcons.c2,
	"/work/sureword": projectIcons.sureword,
	"/work/game-development": projectIcons["gunmetal-orbit"],
	"/work/independent#tab-sweep": projectIcons["tab-sweep"],
	"/work/independent#filesteward": projectIcons.filesteward,
	"/work/independent#uncaged": projectIcons.uncaged,
	"/work/independent#tty7": projectIcons.tty7,
	"/games": hostIcons["games.linecrush.com"],
	"/games#glovr": projectIcons.glovr
};

const projectSites: Record<string, string> = {
	"linecrush.com/scout": projectIcons.scout,
	"spragginsdesigns.github.io/ghostcount/": projectIcons.ghostcount,
	"spragginsdesigns.github.io/jury-swarm/": projectIcons["jury-swarm"],
	"spragginsdesigns.github.io/AI-Prompt-Perfector/": projectIcons["prompt-perfector"]
};

function getDestination(href: string) {
	try {
		return new URL(href, "https://www.spragginsdesigns.xyz");
	} catch {
		return null;
	}
}

export function BrandIcon({ href, size = 20 }: { href: string; size?: number }) {
	const url = getDestination(href);
	if (!url) return null;
	const host = url.hostname.replace(/^www\./, "");
	const local = host === "spragginsdesigns.xyz";
	const path = url.pathname + url.hash;
	const icon = local
		? projectLinks[path] ?? projectLinks[url.pathname]
		: projectSites[host + url.pathname] ?? hostIcons[host];

	if (url.pathname.endsWith(".json")) return <Braces size={size} className="shrink-0" aria-hidden="true" />;
	if (/\/(changelog|whats-new)(\/|$)/.test(url.pathname)) return <History size={size} className="shrink-0" aria-hidden="true" />;
	if (!icon) return local
		? <NavigationIcon href={path} size={size} />
		: <Globe size={size} className="shrink-0" aria-hidden="true" />;

	return (
		<Image
			src={icon}
			alt=""
			aria-hidden="true"
			width={size}
			height={size}
			unoptimized
			className="shrink-0 object-contain"
			style={{ width: size, height: size }}
		/>
	);
}

const storeBadges = {
	"apps.apple.com": { file: "app-store.svg", width: 120, label: "Download on the App Store" },
	"play.google.com": { file: "google-play.png", width: 135, label: "Get it on Google Play" },
	"store.steampowered.com": { file: "steam.svg", width: 131, label: "View on Steam" },
	"spragginsdesigns.itch.io": { file: "itch.svg", width: 130, label: "Available on itch.io" }
} as const;

function getStoreBadge(href: string) {
	const host = getDestination(href)?.hostname;
	return host && Object.prototype.hasOwnProperty.call(storeBadges, host)
		? storeBadges[host as keyof typeof storeBadges]
		: null;
}

export function StoreBadge({ href, product, className }: { href: string; product: string; className?: string }) {
	const badge = getStoreBadge(href);
	if (!badge) return null;

	const googlePlay = badge.file === "google-play.png";

	return (
		<a href={href} aria-label={`${product} · ${badge.label}`} className={className}>
			<span className="flex h-10 items-center justify-center overflow-hidden" style={{ width: badge.width }}>
				<Image
					src={`/images/brands/${badge.file}`}
					alt=""
					width={googlePlay ? 154 : badge.width}
					height={googlePlay ? 60 : 40}
					unoptimized
					className="max-w-none shrink-0"
				/>
			</span>
		</a>
	);
}
