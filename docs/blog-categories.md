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

- "By hand" means Austin typed the code himself. If an agent wrote any of it, the post says which part, or the post belongs in Engineering.
- The explanation is his reasoning, from the conversation. Do not invent a thought process for him.
- Run every snippet before publishing. A post that explains code which does not run is worse than no post.
- No LineCrush code. Use SureWord, the games, this portfolio, or code written for the post.
- Fenced code blocks are highlighted by `rehype-pretty-code` (theme `github-dark`); give each block its language.

## Voice

Both categories are Austin writing as himself. Use the `my-writing-style` skill, and no em dashes, as on the rest of the site.
