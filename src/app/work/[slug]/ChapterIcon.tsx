import {
	Accessibility, Activity, Archive, BookOpen, Search, BriefcaseBusiness, Bug,
	ChartCandlestick, ClipboardCheck, Code2, CreditCard, Database, FlaskConical, Gamepad2,
	Handshake, History, Lightbulb, ListChecks, Milestone, PanelsTopLeft, Plug, Radio, Rocket, Settings2,
	Smartphone, Target, Users, type LucideIcon
} from "lucide-react";
import { ProjectIcon } from "@/components/ProjectIcon";
import type { ProjectId } from "@/lib/projects";

const chapters: Record<string, ProjectId | LucideIcon> = {
	milestones: Milestone,
	"slow-search": Search,
	"stripe-customers": CreditCard,
	"job-queue": ListChecks,
	c2: "c2",
	"trading-infrastructure": ChartCandlestick,
	"native-apps": Smartphone,
	ownership: Handshake,
	sonar: Radio,
	"product-decisions": Target,
	platform: Database,
	"account-linking": Bug,
	production: Activity,
	integrations: Plug,
	"founder-operations": Users,
	lessons: Lightbulb,
	product: BookOpen,
	grounding: Search,
	memory: Settings2,
	"notes-accessibility": Accessibility,
	membership: CreditCard,
	delivery: Rocket,
	"gunmetal-orbit": "gunmetal-orbit",
	"export-testing": ClipboardCheck,
	studio: Gamepad2,
	"cut-loose": "cut-loose",
	"seven-days": "seven-days",
	"tab-sweep": "tab-sweep",
	filesteward: "filesteward",
	"client-delivery": BriefcaseBusiness,
	uncaged: "uncaged",
	tty7: "tty7",
	"developer-tools": Code2,
	dashboard: PanelsTopLeft,
	"security-lab": "security-lab",
	"investing-os": "investing-os",
	"pc-manager": "pc-manager",
	"macbook-manager": "macbook-manager",
	experiments: FlaskConical,
	"earlier-builds": Archive
};

export function ChapterIcon({ id }: { id: string }) {
	const Icon = chapters[id] ?? History;
	return typeof Icon === "string"
		? <ProjectIcon id={Icon} />
		: <Icon size={18} aria-hidden="true" className="shrink-0" />;
}
