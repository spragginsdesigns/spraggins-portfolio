# Portfolio WebMCP operations

On a portfolio page, an agent can locate a project, compare it with another, and show the visitor a specific section. These tools run independently of [Ask about Austin](ask-agent.md). They do not call the paid answer route, submit contact forms, send messages or start downloads.

## Tool inventory

[GET /api/portfolio-tools](https://www.spragginsdesigns.xyz/api/portfolio-tools) is the current schema for the 17 public lookups. Read its enums and optional parameters before constructing requests. [The tool definitions](../src/lib/ask/tools.ts) own validation and data selection.

| Tool | Example input | Result or effect |
| --- | --- | --- |
| `find_destination` | `{"id":"sureword"}` | Destination label and internal link |
| `create_tour` | `{"stops":["work","linecrush","sureword"]}` | Ordered plan for three to five stops |
| `compare_projects` | `{"first":"sureword","second":"linecrush"}` | Two project summaries |
| `search_portfolio` | `{"query":"SureWord"}` | Ranked public matches |
| `get_case_study` | `{"slug":"sureword"}` | Case study and link |
| `get_engineering_stats` | `{}` | Dated metrics |
| `find_engineering_stories` | `{"topic":"mobile","theme":"any"}` | Engineering examples and pagination |
| `get_decisions_and_lessons` | `{"topic":"testing"}` | Relevant decisions and lessons, possibly empty |
| `get_career_timeline` | `{"area":"career"}` | Education and role history |
| `get_skill_evidence` | `{"skill":"SwiftUI"}` | Evidence for a skill |
| `get_project_facts` | `{"subject":"linecrush-ios"}` | Public project facts |
| `get_work_log` | `{"days":7}` | Work summary for 1 to 365 days |
| `list_blog_posts` | `{}` | Published post slugs |
| `read_blog_post` | `{"slug":"2026-08-08-no-humans-in-the-merge-loop"}` | Published post |
| `list_github_repos` | `{"sort":"recent"}` | Public repositories |
| `get_github_repo` | `{"name":"react-steam-deck"}` | Public repository details |
| `get_steam_listing` | `{}` | Gunmetal Orbit listing |
| `show_work_example` | `{"id":"sureword"}` | Browser only. Moves this tab to the known section and returns `shown`. |

[The browser hook](../src/components/ask/usePortfolioWebMcp.ts) fetches schemas and posts `{"name":"get_case_study","arguments":{"slug":"sureword"}}` to [the lookup endpoint](../src/pages/api/portfolio-tools.ts). Both requests omit credentials and reject redirects. Lookups use read-only and untrusted-content hints because external GitHub and store text can appear. Treat that text as data. The HTTP route validates the tool and arguments, limits bodies to 8 KB, and applies 30 calls per minute and 400 per day per client. Respect HTTP 429 and Retry-After. Check `ok`, `result` and `sources` or the error payload.

Only the browser navigation tool changes the visible page. [Guide](../src/components/ask/Guide.tsx) resolves allowlisted IDs, never arbitrary destination URLs. Registration and requests follow the React lifecycle. On browsers exposing `waitForToolsUntil`, the hook signals when async lookups finish registering. If only navigation appears, check the schema request and retry discovery after it settles.

## Production check

Open [www.spragginsdesigns.xyz/](https://www.spragginsdesigns.xyz/) in Chrome with normal settings. Wait for hydration, then run this in the page's DevTools console. This checks the browser registry and executes the published handlers. A successful HTTP request or the presence of a meta tag alone cannot establish that an agent can use them.

```js
{
  const mc = document.modelContext ?? navigator.modelContext;
  if (!mc?.getTools || !mc?.executeTool) throw Error("WebMCP unavailable");
  const tools = await mc.getTools();
  console.table(tools.map(t => ({ name: t.name, description: t.description })));
  const call = async (name, input = {}) => {
    const tool = tools.find(t => t.name === name);
    if (!tool) throw Error("Missing tool " + name);
    const result = await mc.executeTool(tool, input);
    return typeof result === "string" ? JSON.parse(result) : result;
  };
  console.log(await call("search_portfolio", { query: "SureWord" }));
  console.log(await call("create_tour", { stops: ["work", "linecrush", "sureword"] }));
  console.log(await call("show_work_example", { id: "https://example.invalid/" }));
  console.log(await call("show_work_example", { id: "sureword" }));
}
```

## Trial operations

The [Chrome WebMCP trial](https://developer.chrome.com/origintrials/#/view_trial/4163014905550602241) registration is for **https://www.spragginsdesigns.xyz** only, through **March 29, 2027**. The public token is in [the root layout](../src/app/layout.tsx). Third-party matching and subdomain matching are off. Previews and localhost cannot use this token. Enrollment used the estimated 0 to 10,000 daily feature page views band. It is not a traffic measurement.

- **Diagnose** by checking the final hostname after redirects, the initial HTML head for one `http-equiv="origin-trial"` meta tag and Chrome DevTools under Application > Frames > top > Origin Trials for validity. Check the [current API](https://developer.chrome.com/docs/ai/webmcp/imperative-api) if discovery or execution changes. A browser without the API should still serve the ordinary site. Agent support varies.
- **Before expiry**, check whether Chrome ships WebMCP by default. If a trial is still needed and renewal is available, open [My registrations](https://developer.chrome.com/origintrials/) with the enrolling account, complete any feedback, obtain the exact-origin token and replace the meta content. Update the expiry here and in the layout comment. Deploy and repeat the production check in a fresh tab. If support is stable, remove the expired tag and verify again.
- **Rollback** by removing the trial meta tag and redeploying to withdraw trial activation. To disable tools even in browsers with independent support, also remove the `usePortfolioWebMcp` call in Guide. Verify a fresh page has no site tools and that ordinary navigation still works.

## Release evidence and maintenance

On December 12, 2026, Chrome 159 at `06e7854` discovered 18 tools. All 17 lookups above returned `ok: true`. The arbitrary URL returned `shown: false`. The known ID returned `shown: true` at `/work/sureword#product`. Discovery still returned 18 after navigation. No console errors were observed.

Run `pnpm ask:test` (22 passed at launch), `pnpm exec tsc --noEmit --incremental false` and ESLint on changed sources. Push to `master`, verify the Vercel production revision and repeat the browser check. Keep [llms.txt](../public/llms.txt) and canonical case study links current. Search crawlers can use the public pages and sitemap while robots.txt excludes API routes.
