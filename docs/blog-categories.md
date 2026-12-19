# Blog categories

Read this before writing or editing a post in the Interviews or By hand category, or before adding a category.

## What Austin asked for

Austin, 2026-12-19: "I want to start writing blogs about my interview processes, what I did (without leaking sensitive info) whatever I learned from them. Then another castegory for coding by hand and explaining"

## The categories

Defined once in `src/lib/blog-categories.ts`. A post picks one with the `category` frontmatter field. A post with no `category` is `engineering`. An unknown value fails the build with the list of valid ones.

| `category` | Label | Page | What goes in it |
| --- | --- | --- | --- |
| `engineering` (default) | Engineering | `/blog/category/engineering` | Everything published before 2026-12-19, and the daily routine's posts |
| `interviews` | Interviews | `/blog/category/interviews` | One interview process per post: what it asked of him, what he did, what he learned |
| `by-hand` | By hand | `/blog/category/by-hand` | Code Austin typed himself, explained part by part |

```yaml
date: "2026-12-20"
category: "interviews"
tags: ["Career", "System Design"]
```

How it shows up:

- The filter row on `/blog` and the `/blog/category/...` pages appear only when at least two categories have a post (`getActiveCategories` in `src/lib/blog.ts`). Until then `/blog` looks as it did, the category URLs return 404 and the sitemap lists none of them. Publishing the first Interviews or By hand post turns all of it on; nothing else needs editing.
- The card label, `article:section`, JSON-LD `articleSection` and the first RSS `<category>` are the category label for Interviews and By hand posts. Engineering posts keep their first tag there, as before.
- Every post still needs the `scripture` block and still gets a line in `public/llms.txt`.

To add a category, add one entry to `BLOG_CATEGORIES` and a row to the table above.

## Interviews: what stays out

The standing rule in `CLAUDE.md` is that pay, equity and employers applied to stay private. Austin's words for these posts are "without leaking sensitive info". The list below is the agent's reading of that (2026-12-19), not his wording. He can loosen or tighten any line.

Never in an interview post:

- The company's name, its product's name, or a detail that picks it out: funding round, headcount, city plus niche, a phrase from the job listing, a screenshot.
- The name of a recruiter, interviewer or anyone else in the process, or a title specific enough to find them.
- Pay, equity, offer terms, or anything said while negotiating.
- An interview question word for word, a take-home prompt, or anything the company showed him about its own code, systems or plans. Describe the kind of problem, then write his own version of it.
- The exact date of a call. Say "this month" or "last week".
- Criticism of a person. What the process was like is fair to describe; who someone was is not.
- LineCrush internals he talked about in the interview. The moat rules in `CLAUDE.md` apply to what he said there as much as to anything else.

What an interview post is for: the shape of the process (how many rounds, what kind), how he prepared, what he actually did in the room, what went wrong, and what he would do differently. Outcomes are fine in plain terms ("I didn't move on").

Two more rules:

- Ask Austin before publishing a post about a process that is still open. A post can cost him the job it describes.
- The facts come from what Austin tells the agent in the conversation. Do not pull them from Job Finder, Gmail, the calendar or meeting notes unless he says to for that post.

## By hand: what makes it honest

Austin, 2026-12-19, about the first version of the By hand post: "That new blog post sucks... You should go over each new thing that I wrote: why, how, what's interesting about it." A By hand post walks through each program he wrote, one section each: what it does, the code, how it works, and the part that is interesting (the trick, the bug it avoids, the tradeoff). Show real output from running it. Do not pad it with how the repo or the tutoring works.

Who wrote the code is Austin's call. On 2026-12-19 the `code-by-hand` READMEs called his ten builds "reference code, not hand-written", the post repeated that, and he corrected it: "those aren't written by a tutor. Those are written by me." Ask him when a file's notes and his account could disagree; never publish an authorship claim from a repo note alone.

- "By hand" means Austin typed the code himself. If an agent wrote any of it, the post says which part, or the post belongs in Engineering.
- The explanation is his reasoning, from the conversation. Do not invent a thought process for him.
- Run every snippet before publishing. A post that explains code which does not run is worse than no post.
- No LineCrush code. Use SureWord, the games, this portfolio, or code written for the post.
- Fenced code blocks are highlighted by `rehype-pretty-code` (theme `github-dark`); give each block its language.

## Cover art

Austin, 2026-12-19: "use the same style artwork and dont use the api for gpt image, just call codex $imagegen". Each post gets one print in `public/images/blog/prints/`, 1774 x 887 WebP, used as both `cover` and `feature.image`.

Generate it with the Codex CLI's built-in image generator, never the image API. Put the prompt in a file that starts with `$imagegen` and pipe it in, with two existing prints attached as style references:

```bash
codex exec --skip-git-repo-check -s workspace-write -C <scratch dir> -i <print-1.png> -i <print-2.png> - < prompt.txt
```

The prompt names the output file, the subject, and the style: a vintage risograph or woodcut screen print with halftone grain, in near-black, acid lime, deep teal, warm cream and a small coral-orange accent, 2:1 landscape, with the left 40 percent left as plain near-black for the headline, and no words, numbers or logos. Passing the prompt as an argument to a backgrounded `codex exec` fails with "No prompt provided via stdin"; the piped form works. Convert the PNG to WebP at quality 86.

## Voice

Both categories are Austin writing as himself. Use the `my-writing-style` skill, and no em dashes, as on the rest of the site.
