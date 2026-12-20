import {
	Activity, BookOpen, Bot, BriefcaseBusiness, Code2, FileText, Gamepad2, House, Layers,
	LayoutGrid, Mail, MapPin, PanelsTopLeft, Plug, Server, ShieldCheck, Smartphone,
	Sparkles, Store, User, Wrench, type LucideIcon
} from "lucide-react";
import { FaCross } from "react-icons/fa6";

// These destinations appear in the header, footer, case studies and service pages.
const destinations: Record<string, LucideIcon> = {
	"/": House,
	"/work": LayoutGrid,
	"/work/independent": BriefcaseBusiness,
	"/work/independent#developer-tools": Code2,
	"/#about": User,
	"/#projects": BriefcaseBusiness,
	"/#terminal": Bot,
	"/#expertise": Layers,
	"/#work-log": Activity,
	"/#contact": Mail,
	"/resume": FileText,
	"/games": Gamepad2,
	"/blog": BookOpen,
	"/local-websites": Store,
	"/privacy/tab-sweep": ShieldCheck,
	"/services/ai-agent-development": Bot,
	"/services/mobile-app-development": Smartphone,
	"/services/custom-software": Wrench,
	"/services/web-development": PanelsTopLeft,
	"/services/api-integration": Plug,
	"/fresno-web-design": MapPin,
	"/engineering/ai-agents": Sparkles,
	"/engineering/mobile": Smartphone,
	"/engineering/infrastructure": Server
};

export function NavigationIcon({ href, size = 16 }: { href: string; size?: number }) {
	const Icon = href === "/faith" ? FaCross
		: destinations[href] ?? destinations[href.split("#")[0]] ?? BookOpen;
	return <Icon size={size} aria-hidden="true" className="shrink-0" />;
}
