"use client";

import { openGuide } from "./ask/Guide";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { NavigationIcon } from "./NavigationIcon";
import CommandPalette from "@/components/CommandPalette";

const navLinks = [
	{ label: "Projects", href: "/work" },
	{ label: "My story", href: "/#about" },
	{ label: "Ask AI", href: "/#terminal" },
	{ label: "Résumé", href: "/resume" },
	{ label: "Games", href: "/games" },
	{ label: "Blog", href: "/blog" },
	{ label: "Services", href: "/local-websites" }
];

const Header: React.FC = () => {
	const [scrolled, setScrolled] = useState(false);
	const [menuOpen, setMenuOpen] = useState(false);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 40);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<header
			className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
				scrolled || menuOpen
					? "bg-background/80 backdrop-blur-md border-b border-border/40 shadow-lg shadow-background/20"
					: "bg-transparent border-b border-transparent"
			}`}
		>
			<div className="mx-auto flex h-16 w-full max-w-[79.5rem] items-center justify-between px-4 md:px-7">
				<Link
					href="/"
					className="inline-flex items-center gap-2 font-heading font-bold text-lg tracking-tight"
					onClick={() => setMenuOpen(false)}
				>
					<Image src="/favicon.svg" alt="" width={26} height={26} unoptimized />
					<span><span className="text-primary">Austin</span>{" "}<span className="text-foreground">Spraggins</span></span>
				</Link>

				{/* Desktop nav */}
				<nav aria-label="Main navigation" className="hidden min-[1120px]:flex items-center gap-3 xl:gap-5">
					{navLinks.map((link) => (
						<Link
							key={link.label}
							href={link.href}
							onClick={event => { if (link.href === "/#terminal") { event.preventDefault(); openGuide(); } }}
							className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
						>
							<NavigationIcon href={link.href} />{link.label}
						</Link>
					))}
					<button
						type="button"
						onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
						className="flex items-center gap-2 text-sm text-muted-foreground border border-border/50 rounded-full px-3 py-1.5 hover:text-primary hover:border-primary/50 transition-all"
						aria-label="Open command palette"
					>
						<Search className="w-3.5 h-3.5" />
						<kbd className="text-[10px] bg-card px-1.5 py-0.5 rounded border border-border/50">
							⌘K
						</kbd>
					</button>
					<Link
						href="/#contact"
						className="inline-flex items-center gap-1.5 text-sm font-semibold bg-primary text-background px-4 py-1.5 rounded-full hover:shadow-lg hover:shadow-primary/25 transition-all"
					>
						<NavigationIcon href="/#contact" />Contact
					</Link>
				</nav>

				{/* Mobile: search + menu buttons */}
				<div className="flex items-center gap-1 min-[1120px]:hidden">
					<button
						type="button"
						className="p-3 text-muted-foreground hover:text-primary transition-colors"
						aria-label="Open command palette"
						onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
					>
						<Search className="w-5 h-5" />
					</button>
					<button
						type="button"
						className="p-3 text-muted-foreground hover:text-primary transition-colors"
						aria-label={menuOpen ? "Close menu" : "Open menu"}
						aria-expanded={menuOpen}
						onClick={() => setMenuOpen((open) => !open)}
					>
						{menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
					</button>
				</div>
			</div>

			{/* Mobile nav */}
			{menuOpen && (
				<nav aria-label="Main navigation" className="min-[1120px]:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto bg-background/95 backdrop-blur-md border-b border-border/40">
					<div className="container mx-auto px-4 py-3 flex flex-col gap-1">
						{navLinks.map((link) => (
							<Link
								key={link.label}
								href={link.href}
								className="py-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
								onClick={event => { setMenuOpen(false); if (link.href === "/#terminal") { event.preventDefault(); openGuide(); } }}
							>
								<NavigationIcon href={link.href} />{link.label}
							</Link>
						))}
						<Link href="/#contact" className="inline-flex items-center gap-1.5 py-3 text-sm font-semibold text-primary"
							onClick={() => setMenuOpen(false)}>
							<NavigationIcon href="/#contact" />Contact
						</Link>
					</div>
				</nav>
			)}

			<CommandPalette />
		</header>
	);
};

export default Header;
