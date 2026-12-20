import React from "react";
import Link from "next/link";
import { engineeringPages } from "@/lib/engineering-pages";
import { NavigationIcon } from "./NavigationIcon";

const links = [
	["/", "Home"],
	["/#about", "About"],
	["/faith", "My Faith"],
	["/#projects", "Selected work"],
	["/work", "All projects"],
	["/resume", "Résumé"],
	["/games", "Games"],
	["/local-websites", "Software services"],
	["/#expertise", "Expertise"],
	["/#contact", "Contact"],
	["/blog", "Blog"]
];

const Footer: React.FC = () => {
	const currentYear = new Date().getFullYear();

	return (
		<footer id="footer" className="bg-card/50 border-t border-border/50 text-foreground py-8">
			<div className="container mx-auto px-4">
				<nav aria-label="Services and engineering" className="mb-8 grid gap-6 border-b border-border/50 pb-8 sm:grid-cols-2">
					{(["service", "engineering"] as const).map(kind => (
						<div key={kind}>
							<p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
								{kind === "service" ? "Development services" : "Engineering examples"}
							</p>
							<ul className="grid gap-x-5 text-sm text-muted-foreground lg:grid-cols-2">
								{engineeringPages.filter(page => page.kind === kind).map(page => (
									<li key={page.path}>
										<Link href={page.path} className="inline-flex min-h-11 items-center gap-2 hover:text-primary">
											<NavigationIcon href={page.path} />{page.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</nav>
				<nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 text-sm text-muted-foreground">
					{links.map(([href, label]) => (
						<Link key={href} href={href} className="inline-flex min-h-11 items-center gap-1.5 hover:text-primary transition-colors">
							<NavigationIcon href={href} />{label}
						</Link>
					))}
				</nav>
				<p className="mt-5 text-center text-xs text-muted-foreground">&copy; {currentYear} Austin Spraggins. All rights reserved.</p>
			</div>
		</footer>
	);
};

export default Footer;
