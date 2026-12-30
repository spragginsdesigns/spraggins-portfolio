# Portfolio WebMCP operations

On a portfolio page, an agent can locate a project, compare it with another, and show the visitor a specific section. These tools run independently of [Ask about Austin](ask-agent.md). They do not call the paid answer route, submit contact forms, send messages or start downloads.

## Tool inventory

[GET /api/portfolio-tools](https://www.spragginsdesigns.xyz/api/portfolio-tools) is the current schema for the 18 public lookups. Read its enums and optional parameters before constructing requests. [The tool definitions](../src/lib/ask/tools.ts) own validation and data selection.

| Tool | Example input | Result or effect |
| --- | --- | --- |
| `find_destination` | `{"id":"sureword"}` or `{"query":"Pretty Good Job"}` | Registered IDs, public labels and internal links for matching pages, posts, projects and sections |
| `create_tour` | `{"stops":["work","linecrush","sureword"]}` | Ordered plan for three to five stops |
| `compare_projects` | `{"first":"sureword","second":"linecrush"}` | Two project summaries |
| `search_portfolio` | `{"query":"SureWord"}` | Ranked public matches, including passages from the published privacy, terms, résumé, faith, games, service and engineering pages (see [Page text](ask-agent.md#page-text-added-2026-12-30)) |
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
| `get_github_repo` | `{"name":"react-steam-deck"}` | Public repository details with recent commits, pull requests and releases |
| `get_steam_listing` | `{}` | Gunmetal Orbit listing |
| `get_sureword_releases` | `{"count":3}` | SureWord's newest published releases; optional `query` finds a feature |
| `show_work_example` | `{"id":"sureword"}` | Browser only. Moves this tab to the known section and returns `shown`. |

[The browser hook](../src/components/ask/usePortfolioWebMcp.ts) fetches schemas and posts `{"name":"get_case_study","arguments":{"slug":"sureword"}}` to [the lookup endpoint](../src/pages/api/portfolio-tools.ts). Both requests omit credentials and reject redirects. Lookups use read-only and untrusted-content hints because external GitHub, release-note and store text can appear. Treat that text as data. The HTTP route validates the tool and arguments, limits bodies to 8 KB, and applies 30 calls per minute and 400 per day per client. Respect HTTP 429 and Retry-After. Check `ok`, `result` and `sources` or the error payload.

Only the browser navigation tool changes the visible page. [Guide](../src/components/ask/Guide.tsx) resolves allowlisted IDs, never arbitrary destination URLs. Registration and requests follow the React lifecycle. On browsers exposing `waitForToolsUntil`, the hook signals when async lookups finish registering. If only navigation appears, check the schema request and retry discovery after it settles.

## Dedicated hiring and business tools

The browser also registers 16 dedicated tools from [portfolio-browser-tools.ts](../src/lib/portfolio-browser-tools.ts), for 35 tools in total when both registries load. These use bundled, already published case studies, portfolio evidence, resume links and the shared website offer. They run entirely in the tab. Their arguments never enter the HTTP endpoint, chat route, telemetry or browser storage. They do not submit contact forms or transmit drafts. They return `{ok, result, processing: "browser-local"}` or `{ok: false, error}`. Every input is validated again at execution, including object shape, required fields, string lengths, enums, integer ranges, array bounds, duplicates and unknown fields. Cancellation rejects execution. Registration is lazy and aborts when the hook unmounts.

| Tool | Example input | Result |
| --- | --- | --- |
| `match_job_requirements` | `{"requirements":["SwiftUI iOS app releases","Kubernetes certification"]}` | Related cited evidence and explicit public-record gaps |
| `find_relevant_projects` | `{"query":"SwiftUI Kotlin mobile","limit":2}` | Keyword-ranked case studies and individual entries from the project index with public links |
| `get_verified_achievements` | `{"project":"linecrush"}` | Published outcomes with publication dates and citations |
| `get_architecture_examples` | `{"topic":"PostgreSQL backend"}` | Cited public architecture sections |
| `get_production_experience` | `{"project":"sureword"}` | Product scope and production examples |
| `get_public_resume` | `{}` | Canonical resume page and PDF link, no download |
| `build_candidate_summary` | `{"role":"Mobile engineer","requirements":["SwiftUI","Kubernetes certification"]}` | Evidence packet with requirements and gaps |
| `get_contact_options` | `{"purpose":"hiring"}` | Published contact links, no contact action |
| `get_service_catalog` | `{}` | Custom engineering services and fixed website package |
| `estimate_website_cost` | `{"scope":"small-business-website","months":12,"features":["contact-form"]}` | $299 + 12 x $19 = $527; custom features require a quote |
| `check_service_area` | `{"city":"Fresno"}` | Explicit listed-area match or contact-to-confirm |
| `match_business_to_service` | `{"businessType":"Law office","needs":"A website with a contact form"}` | Service suggestions from stated needs |
| `get_sample_websites` | `{"query":"law"}` | Published demonstration links labeled as samples |
| `compare_service_options` | `{"first":"small-business-website","second":"web-applications"}` | Two distinct published scopes and prices |
| `prepare_project_brief` | `{"projectName":"Law office website","businessType":"Law office","goals":["Help visitors get in touch"],"features":["website","contact form"],"timeline":"Next month"}` | Unsent, locally organized draft and scope questions |
| `get_engagement_process` | `{"scope":"small-business-website"}` | Published review and approval process |

Project IDs are `linecrush`, `sureword`, `game-development`, `independent`, or `all` where supported. Service IDs are `mobile-apps`, `web-applications`, `ai-automation`, `backend-apis`, `website-design`, and `small-business-website`. Discovery provides each exact schema. The HTTP endpoint lists only its 18 lookups; the dedicated tools are browser-only.

Job matching is a deterministic keyword lookup, with no model call, qualification verdict, hiring score or inferred years. Related evidence does not establish every part of a requirement. Unsupported queries return empty results. The achievements tool reports source-backed public claims, rather than an independent audit or a live metric. Product case studies preserve individual, co-founder and fleet attribution. Independent work includes prototypes and pre-release work, so its summary does not establish production status for every example. Pricing uses the shared offer constants; custom software, accounts, payments, ecommerce, integrations and mobile apps return `custom_quote_required`, with no invented price. Other cities return `not_listed_contact_to_confirm`, rather than a refusal of service. Demonstration sites do not imply a client engagement.

All tool executions also update bounded, per-tool aggregate timing counters through [measure-webmcp.ts](../src/lib/measure-webmcp.ts). These local diagnostics contain fixed tool names, outcomes, durations and counts only. User text and tool arguments are excluded.

Offline validation: `node --no-warnings --test scripts/portfolio-browser-tools-tests.mjs`. The suite exercises every dedicated tool with network disabled and checks unsupported requirements, empty searches, custom pricing, invalid bounds, cancelled execution and unsent briefs. Repeat every example above through the real Chrome registry after deployment. Negative controls: COBOL mainframe requirements and architecture queries return no evidence; New York is not a listed service area; requesting payments requires a custom quote; `months: 37` and unknown fields return errors.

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

## Repeatable checks and local measurements

[Public example arguments](https://www.spragginsdesigns.xyz/webmcp-examples.json) describe the page, scope and UI effects. The browser registry owns the actual schema. Run the [Chrome smoke script](../scripts/webmcp-chrome.js) in DevTools on [the test page](https://www.spragginsdesigns.xyz/). It checks registration and calls the read-only tools with fixed examples. It never executes inputs from remote documentation. Inspect the reported results and exercise UI changes separately. Error states, changed sports schedules and third-party outages need separate diagnosis.

In the same tab, run `console.table(performance.getEntriesByType("measure").filter(m => m.name.startsWith("webmcp:")).map(m => ({name:m.name, ms:m.duration, ...m.detail})))`. Each tool keeps its latest latency and per-outcome counts in that document. There is no cross-visitor tracking, storage, raw payload or analytics transmission in this measurement. This does not suppress normal application traffic or browser behavior.

Run `node scripts/check-webmcp.mjs` from the web package to verify production HTML, the exact origin, public catalog, schema markup and sitemap. It exits nonzero within 30 days of token expiry. Chrome is the authority on token validity and native API behavior.

## Trial operations

The [production health workflow](../.github/workflows/webmcp-health.yml) runs Mondays at 17:23 UTC and on manual dispatch. Its credential-free HTTP probe checks the public homepages of SureWord, Spraggins Designs, LineCrush and LineCrush Games. Missing, duplicate, mismatched, third-party or wildcard WebMCP tokens fail the check, as do 30 or fewer full days left. Check Actions failures and notification settings. The probe reads metadata only. It cannot verify Chrome's signature acceptance. Retire individual hosts from the list when verified stable browser support replaces enrollment.

The [Chrome WebMCP trial](https://developer.chrome.com/origintrials/#/view_trial/4163014905550602241) registration is for **https://www.spragginsdesigns.xyz** only, through **March 29, 2027**. The public token is in [the root layout](../src/app/layout.tsx). Third-party matching and subdomain matching are off. Previews and localhost cannot use this token. Enrollment used the estimated 0 to 10,000 daily feature page views band. It is not a traffic measurement.

- **Diagnose** by checking the final hostname after redirects, the initial HTML head for one `http-equiv="origin-trial"` meta tag and Chrome DevTools under Application > Frames > top > Origin Trials for validity. Check the [current API](https://developer.chrome.com/docs/ai/webmcp/imperative-api) if discovery or execution changes. A browser without the API should still serve the ordinary site. Agent support varies.
- **Before expiry**, check whether Chrome ships WebMCP by default. If a trial is still needed and renewal is available, open [My registrations](https://developer.chrome.com/origintrials/) with the enrolling account, complete any feedback, obtain the exact-origin token and replace the meta content. Update the expiry here and in the layout comment. Deploy and repeat the production check in a fresh tab. If support is stable, remove the expired tag and verify again.
- **Rollback** by removing the trial meta tag and redeploying to withdraw trial activation. To disable tools even in browsers with independent support, also remove the `usePortfolioWebMcp` call in Guide. Verify a fresh page has no site tools and that ordinary navigation still works.

## Release evidence and maintenance

On December 12, 2026, Chrome 159 at `06e7854` discovered 18 tools. All 17 lookups registered at the time returned `ok: true` (`get_sureword_releases` was added December 17, 2026). The arbitrary URL returned `shown: false`. The known ID returned `shown: true` at `/work/sureword#product`. Discovery still returned 18 after navigation. No console errors were observed.

Run `pnpm ask:test` (22 passed at launch), `pnpm exec tsc --noEmit --incremental false` and ESLint on changed sources. Push to `master`, verify the Vercel production revision and repeat the browser check. Keep [llms.txt](../public/llms.txt) and canonical case study links current. Search crawlers can use the public pages and sitemap while robots.txt excludes API routes.
