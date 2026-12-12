/** Only resolve local commands. Arguments keep their original case and slashes. */
export function parseCommand(raw: string) {
	const input = raw.trim();
	const slash = input.startsWith("/");
	const command = slash ? input.slice(1).trimStart() : input;
	const [name = "", ...args] = command.toLowerCase().split(/\s+/);
	return { slash, command, name, args, rawArgs: command.slice(name.length).trim() };
}

export const actions: Record<string, string> = {
	help: "Show commands and examples",
	"ask ": "Ask about Austin’s work",
	chat: "Ask follow-up questions directly",
	projects: "Browse shipped products",
	"open ": "Jump to a portfolio section",
	"tour ": "Start a guided tour",
	"agent run": "Watch a simulated delivery",
	"agent status": "See the published fleet stats",
	about: "Meet Austin",
	skills: "Engineering stack",
	experience: "Work history",
	agents: "How the AI fleet works",
	games: "Games and Steam releases",
	education: "Education and teaching",
	contact: "Get in touch",
	resume: "Read the short résumé",
	socials: "Public profiles",
	status: "Inspect this session",
	history: "Recent commands",
	copy: "Copy the last result",
	clear: "Clear the screen",
	new: "Reset this session and history",
	shortcuts: "Keyboard shortcuts",
	guide: "Switch to the visual guide",
	exit: "Close the terminal",
	ls: "List portfolio files",
	"cat ": "Read a file",
	"cd ": "Explore a directory",
	pwd: "Current directory",
	whoami: "Current visitor",
	"echo ": "Print text",
	"man ": "Look up a command",
	date: "Current date and time",
	uptime: "Time in production",
	neofetch: "System overview",
	"cowsay ": "Say it with a cow"
};

export function completions(input: string, argumentsByName: Record<string, Record<string, string>>) {
	const { name, command, slash } = parseCommand(input);
	const prefix = slash ? "/" : "";
	const key = command.toLowerCase().replace(/\s+/g, " ");
	const hasArgs = /\s/.test(input.trimStart().replace(/^\/\s*/, ""));
	if (hasArgs && Object.hasOwn(argumentsByName, name)) {
		const query = key.slice(name.length).trimStart();
		return Object.entries(argumentsByName[name]).filter(([token]) => token.startsWith(query))
			.map(([token, label]) => ({ value: prefix + name + " " + token, label }));
	}
	if (hasArgs && name !== "agent") return [];
	return Object.entries(actions).filter(([value]) => value.startsWith(key))
		.map(([value, label]) => ({ value: prefix + value, label }));
}

export function searchHistory(commands: string[], query: string) {
	const needle = query.toLowerCase();
	return Array.from(new Set([...commands].reverse())).filter(cmd => cmd.toLowerCase().includes(needle));
}

export const shortcuts = [
	"/          Browse commands",
	"Tab        Complete a command",
	"↑ ↓        Select or recall",
	"Ctrl+R     Search history",
	"Ctrl+L     Clear screen",
	"Ctrl+U     Clear input",
	"Ctrl+C     Interrupt",
	"Esc        Dismiss or stop",
	"!!         Repeat last command"
].join("\n");

export const help = [
	"COMMANDS",
	"Type / to filter. Use Tab to complete.",
	"Both help and /help work.",
	"",
	"Try these",
	"/ask What did Austin build?",
	"/open sureword",
	"/tour ai",
	"/agent run   (simulation)",
	"",
	"Portfolio",
	"about  skills  projects  experience",
	"agents  games  education  contact",
	"resume  socials  open  tour  guide",
	"",
	"Session",
	"chat  ask  status  copy  history",
	"shortcuts  clear  new  exit",
	"",
	"Virtual shell",
	"ls  pwd  whoami  cat  cd  echo",
	"man  date  uptime  neofetch",
	"",
	"Use /help <command> for details."
].join("\n");
