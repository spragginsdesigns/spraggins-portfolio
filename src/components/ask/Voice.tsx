import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, X } from "lucide-react";
import css from "./Explore.module.css";

interface Recognition {
	start(): void;
	abort(): void;
	onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
	onerror: (e: { error: string }) => void;
	onend: () => void;
}
type Constructor = new () => Recognition;

export function Dictate({append}: {append: (text: string) => void}) {
	const api = window as Window & { SpeechRecognition?: Constructor; webkitSpeechRecognition?: Constructor };
	const Recognizer = api.SpeechRecognition ?? api.webkitSpeechRecognition;
	const active = useRef<Recognition>();
	const [state, setState] = useState("");
	function clear() {
		const session = active.current;
		active.current = undefined;
		session?.abort();
	}
	useEffect(() => clear, []);
	if (!Recognizer) return null;
	function listen() {
		if (!Recognizer || active.current) return;
		try {
			window.speechSynthesis?.cancel();
			const session = new Recognizer();
			active.current = session;
			session.onresult = e => {
				if (session !== active.current) return;
				const words = e.results[0]?.[0]?.transcript.trim();
				if (words) append(words);
				clear();
				setState(words ? "" : "No speech heard. Try again.");
			};
			session.onerror = e => {
				if (session !== active.current) return;
				clear();
				setState(e.error === "not-allowed" ? "Microphone access blocked. Type your question instead." : "Dictation unavailable. Try typing instead.");
			};
			session.onend = () => {
				if (session !== active.current) return;
				active.current = undefined;
				setState("No speech heard. Try again.");
			};
			setState("Listening…");
			session.start();
		} catch {
			clear();
			setState("Couldn’t start dictation. Type your question instead.");
		}
	}
	const close = () => { clear(); setState(""); };
	return <>
		{state && <aside className={css.notice} role="status">
			{state === "confirm" ? <>Your browser may send audio to its speech service. Review the text before you send it.
				<button type="button" onClick={listen}>Start dictation</button></> : state}
			<button type="button" aria-label="Dismiss dictation" onClick={close}><X size={16}/></button>
		</aside>}
		<button type="button" className={css.mic} title="Dictate question" aria-label={active.current ? "Cancel dictation" : "Dictate question"} onClick={() => state ? close() : setState("confirm")}>
			{active.current ? <Square size={16}/> : <Mic size={18}/>}
		</button>
	</>;
}

export function ReadAloud({text}: {text: string}) {
	const [playing,setPlaying] = useState(false);
	const [error,setError] = useState(false);
	const own = useRef<SpeechSynthesisUtterance>();
	const speech = window.speechSynthesis;
	useEffect(() => () => {
		if (own.current) { own.current = undefined; speech.cancel(); }
	}, [speech]);
	if (!speech || !window.SpeechSynthesisUtterance) return null;
	function toggle() {
		speech.cancel();
		if (playing) { own.current = undefined; setPlaying(false); return; }
		const line = new SpeechSynthesisUtterance(text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*#|`]/g, " "));
		own.current = line;
		setError(false);
		setPlaying(true);
		const finish = (e: SpeechSynthesisEvent) => {
			if (own.current !== line) return;
			own.current = undefined;
			setPlaying(false);
			if ("error" in e && !["canceled","interrupted"].includes(String(e.error))) setError(true);
		};
		line.onend = finish;
		line.onerror = finish;
		speech.speak(line);
	}
	return <>{error && <span role="status">Audio unavailable</span>}<button aria-label={playing ? "Stop reading" : "Read aloud"} title={playing ? "Stop reading" : "Read aloud"} onClick={toggle}>
		{playing ? <Square size={14}/> : <Volume2 size={16}/>}
	</button></>;
}
