import { Code2, MessagesSquare, PencilLine } from "lucide-react";
import type { BlogCategory } from "@/lib/blog-categories";

const categories = { engineering: Code2, interviews: MessagesSquare, "by-hand": PencilLine };

export default function CategoryIcon({ category }: { category: BlogCategory }) {
	const Icon = categories[category];
	return <Icon size={16} aria-hidden="true" />;
}
