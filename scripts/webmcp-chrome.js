// Run in Chrome DevTools on the canonical page specified in webmcp-examples.json.
// Uses only the fixed local examples below. No remote input drives a tool call.
(async () => {
  const page = "https://www.spragginsdesigns.xyz/";
  if (location.origin + location.pathname !== page) throw Error("Open " + page);
  const mc = document.modelContext ?? navigator.modelContext;
  if (!mc?.getTools || !mc?.executeTool) throw Error("WebMCP unavailable");
  const samples = {
    "find_destination": {
      "id": "sureword"
    },
    "create_tour": {
      "stops": [
        "work",
        "linecrush",
        "sureword"
      ]
    },
    "compare_projects": {
      "first": "sureword",
      "second": "linecrush"
    },
    "search_portfolio": {
      "query": "SureWord"
    },
    "get_case_study": {
      "slug": "sureword"
    },
    "get_engineering_stats": {},
    "find_engineering_stories": {
      "topic": "mobile",
      "theme": "any"
    },
    "get_decisions_and_lessons": {
      "topic": "testing"
    },
    "get_career_timeline": {
      "area": "career"
    },
    "get_skill_evidence": {
      "skill": "SwiftUI"
    },
    "get_project_facts": {
      "subject": "linecrush-ios"
    },
    "get_work_log": {
      "days": 7
    },
    "list_blog_posts": {},
    "read_blog_post": {
      "slug": "2026-08-08-no-humans-in-the-merge-loop"
    },
    "list_github_repos": {
      "sort": "recent"
    },
    "get_github_repo": {
      "name": "react-steam-deck"
    },
    "get_steam_listing": {},
    "get_sureword_releases": {
      "count": 3
    },
    "match_job_requirements": {
      "requirements": [
        "SwiftUI iOS app releases",
        "Kubernetes certification"
      ]
    },
    "find_relevant_projects": {
      "query": "SwiftUI Kotlin mobile",
      "limit": 2
    },
    "get_verified_achievements": {
      "project": "linecrush"
    },
    "get_architecture_examples": {
      "topic": "PostgreSQL backend"
    },
    "get_production_experience": {
      "project": "sureword"
    },
    "get_public_resume": {},
    "build_candidate_summary": {
      "role": "Mobile engineer",
      "requirements": [
        "SwiftUI",
        "Kubernetes certification"
      ]
    },
    "get_contact_options": {
      "purpose": "hiring"
    },
    "get_service_catalog": {},
    "estimate_website_cost": {
      "scope": "small-business-website",
      "months": 12,
      "features": [
        "contact-form"
      ]
    },
    "check_service_area": {
      "city": "Fresno"
    },
    "match_business_to_service": {
      "businessType": "Law office",
      "needs": "A website with a contact form"
    },
    "get_sample_websites": {
      "query": "law"
    },
    "compare_service_options": {
      "first": "small-business-website",
      "second": "web-applications"
    },
    "prepare_project_brief": {
      "projectName": "Law office website",
      "businessType": "Law office",
      "goals": [
        "Help visitors get in touch"
      ],
      "features": [
        "website",
        "contact form"
      ],
      "timeline": "Next month"
    },
    "get_engagement_process": {
      "scope": "small-business-website"
    },
    "show_work_example": {
      "id": "sureword"
    }
  };
  const tools = await mc.getTools();
  const missing = Object.keys(samples).filter(name => !tools.some(t => t.name === name));
  if (missing.length) throw Error("Missing tools: " + missing.join(", "));
  const rows = [];
  for (const [name, args] of Object.entries(samples)) {
    const tool = tools.find(t => t.name === name);
    if (!tool.annotations?.readOnlyHint) continue;
    const start = performance.now();
    try {
      const raw = await mc.executeTool(tool, args, { signal: AbortSignal.timeout(45000) });
      const data = typeof raw === "string" ? JSON.parse(raw) : raw;
      const ok = !!data && !data.error && data.ok !== false && !["invalid_input", "unavailable", "unknown_team"].includes(data.status);
      rows.push({ name, ok, status: data?.status ?? (ok ? "ok" : "failed"), ms: Math.round(performance.now() - start) });
    } catch {
      rows.push({ name, ok: false, status: "exception" });
    }
  }
  console.table(rows);
  if (rows.length !== 33 || rows.some(r => !r.ok)) throw Error("Check tool results and availability");
  return rows;
})();
