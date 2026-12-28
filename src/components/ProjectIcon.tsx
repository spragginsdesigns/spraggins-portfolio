import Image from "next/image";
import { BookOpen, BriefcaseBusiness, Laptop, Monitor, ShieldCheck } from "lucide-react";
import { Si1Password, SiMeta, SiPerplexity, SiSteamdeck } from "react-icons/si";
import { projectIcons, type ProjectId } from "@/lib/projects";
import styles from "./ProjectIcon.module.css";

const brandIcons = {
	"1password": Si1Password,
	meta: SiMeta,
	perplexity: SiPerplexity,
	steamdeck: SiSteamdeck,
	shield: ShieldCheck,
	briefcase: BriefcaseBusiness,
	ledger: BookOpen,
	desktop: Monitor,
	laptop: Laptop
};

export function ProjectIcon({ id }: { id: ProjectId }) {
	const icon = projectIcons[id];
	const Mark = typeof icon === "string" ? null : brandIcons[icon.brand];
	return (
		<span className={styles.icon} data-project-icon={id} aria-hidden="true">
			{typeof icon === "string"
				? <Image src={icon} width={44} height={44} unoptimized alt="" />
				: Mark && <Mark size={26} focusable="false" />}
		</span>
	);
}
