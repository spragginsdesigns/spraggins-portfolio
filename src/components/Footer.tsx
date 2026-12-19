import React from "react";
import Link from "next/link";
import { engineeringPages } from "@/lib/engineering-pages";

const Footer: React.FC = () => {
	const currentYear = new Date().getFullYear();

	return (
		<footer className="bg-card/50 border-t border-border/50 text-foreground py-8">
			<div className="container mx-auto px-4">
				<nav aria-label="Services and engineering" className="mb-8 grid gap-6 border-b border-border/50 pb-8 sm:grid-cols-2">
					{(["service", "engineering"] as const).map(kind => <div key={kind}><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">{kind === "service" ? "Development services" : "Engineering examples"}</p><ul className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground">{engineeringPages.filter(page => page.kind === kind).map(page => <li key={page.path}><Link href={page.path} className="inline-flex min-h-11 items-center hover:text-primary">{page.label}</Link></li>)}</ul></div>)}
				</nav>
				<div className="flex flex-col md:flex-row justify-between items-center">
					<div className="mb-4 md:mb-0">
						<p>&copy; {currentYear} Austin Spraggins. All rights reserved.</p>
					</div>
					<div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
						<Link href="/" className="hover:text-primary transition-colors">
							Home
						</Link>
						<Link
							href="/#about"
							className="hover:text-primary transition-colors"
						>
							About
						</Link>
						<Link
							href="/faith"
							className="hover:text-primary transition-colors"
						>
							My Faith
						</Link>
						<Link
							href="/#projects"
							className="hover:text-primary transition-colors"
						>
							Selected work
						</Link>
						<Link href="/work" className="hover:text-primary transition-colors">
							All projects
						</Link>
						<Link href="/resume" className="hover:text-primary transition-colors">
							Résumé
						</Link>
						<Link
							href="/games"
							className="hover:text-primary transition-colors"
						>
							Games
						</Link>
						<Link
							href="/local-websites"
							className="hover:text-primary transition-colors"
						>
							Software services
						</Link>
						<Link
							href="/#expertise"
							className="hover:text-primary transition-colors"
						>
							Expertise
						</Link>
						<Link
							href="/#contact"
							className="hover:text-primary transition-colors"
						>
							Contact
						</Link>
						<Link
							href="/blog"
							className="hover:text-primary transition-colors"
						>
							Blog
						</Link>
					</div>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
