const base = (process.env.SMOKE_BASE_URL || "https://www.biozaz.com").replace(/\/$/, "");
const origin = new URL(base).origin;
const requireEnforcingCsp =
  process.argv.includes("--require-enforcing-csp") ||
  process.env.SMOKE_REQUIRE_ENFORCING_CSP === "1";

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const bypassSecret = process.env.VERCEL_BYPASS_SECRET || "";
const withBypass = (headers = {}) =>
  bypassSecret ? { ...headers, "x-vercel-protection-bypass": bypassSecret } : { ...headers };

const get = (path, init = {}) =>
  fetch(`${base}${path}`, {
    ...init,
    cache: "no-store",
    redirect: "manual",
    headers: withBypass({ ...(init.headers || {}) })
  });

(async () => {
  try {
    const home = await get("/");
    check("public_home", home.status === 200, `status=${home.status}`);

    const admin = await get("/admin");
    const adminLocation = admin.headers.get("location") || "";
    check(
      "protected_admin_redirect",
      admin.status === 307 && adminLocation.includes("/login"),
      `status=${admin.status} location=${adminLocation}`
    );
    check(
      "no_cookie_redirect_reason",
      adminLocation.includes("error=sign_in_required") &&
        !adminLocation.includes("session_expired"),
      `location=${adminLocation}`
    );

    const forgedCookie = await get("/admin", {
      headers: { Cookie: "sb-biozaz-auth-token=forged" }
    });
    const forgedCookieLocation = forgedCookie.headers.get("location") || "";
    check(
      "invalid_cookie_redirect_reason",
      forgedCookie.status === 307 &&
        forgedCookieLocation.includes("error=session_expired"),
      `status=${forgedCookie.status} location=${forgedCookieLocation}`
    );

    const session = await get("/api/auth/session");
    const sessionJson = await session.json();
    check(
      "anon_session_fail_closed",
      session.status === 401 && sessionJson?.user === null,
      `status=${session.status}`
    );

    const sdk = await get("/api/auth/sdk-session");
    check("removed_sdk_session", sdk.status === 404, `status=${sdk.status}`);

    const price = await get("/api/products/price?id=1");
    check("protected_pricing", price.status === 401, `status=${price.status}`);

    const forged = await get("/api/products/price?id=1", {
      headers: { "x-biozaz-access-token": "forged" }
    });
    check("forged_internal_header_rejected", forged.status === 401, `status=${forged.status}`);

    const enquiries = await get("/api/enquiries");
    check("anon_enquiries_blocked", enquiries.status === 401, `status=${enquiries.status}`);

    const publicFeedback = await get("/api/feedback/public");
    const feedbackJson = await publicFeedback.json();
    const summary = feedbackJson?.data;
    const aggregateOnly =
      summary &&
      typeof summary === "object" &&
      !Array.isArray(summary) &&
      Object.keys(summary).sort().join(",") === "averageRating,count" &&
      (summary.averageRating === null ||
        (typeof summary.averageRating === "number" &&
          summary.averageRating >= 1 &&
          summary.averageRating <= 5)) &&
      Number.isInteger(summary.count) &&
      summary.count >= 0 &&
      !/client_id|client_name|hospital_name|message|email|ticket/i.test(
        JSON.stringify(feedbackJson)
      );
    check(
      "public_feedback_aggregate_only",
      publicFeedback.status === 200 && Boolean(aggregateOnly),
      `status=${publicFeedback.status}`
    );

    const csrf = await get("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    });
    check("csrf_origin_required", csrf.status === 403, `status=${csrf.status}`);

    const allowedOrigin = await get("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: "{"
    });
    check("valid_origin_reaches_validation", allowedOrigin.status === 400, `status=${allowedOrigin.status}`);

    const loginPage = await get("/login");
    const cspEnforce = loginPage.headers.get("content-security-policy") || "";
    const cspReportOnly = loginPage.headers.get("content-security-policy-report-only") || "";
    // Default is rollout-tolerant (report-only accepted). Release gate can require enforcing CSP.
    const csp = requireEnforcingCsp ? cspEnforce : (cspEnforce || cspReportOnly);
    const cspMode = cspEnforce ? "enforce" : (cspReportOnly ? "report-only" : "missing");
    const headersOk =
      (!requireEnforcingCsp || Boolean(cspEnforce)) &&
      csp.includes("nonce-") &&
      csp.includes("strict-dynamic") &&
      !csp.includes("*.supabase.co") &&
      !csp.includes("'unsafe-eval'") &&
      loginPage.headers.get("strict-transport-security")?.includes("max-age=") &&
      loginPage.headers.get("x-frame-options") === "DENY" &&
      loginPage.headers.get("x-content-type-options") === "nosniff" &&
      loginPage.headers.get("referrer-policy") === "strict-origin-when-cross-origin" &&
      !loginPage.headers.get("access-control-allow-origin");
    check("production_headers", headersOk, `csp_mode=${cspMode} nonce=${csp.includes("nonce-")} require_enforcing=${requireEnforcingCsp}`);

    const sitemap = await get("/sitemap.xml");
    const sitemapText = await sitemap.text();
    const locs = [...sitemapText.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((m) => m[1].trim());
    const sitemapOk =
      sitemap.status === 200 &&
      locs.length > 0 &&
      locs.every(
        (u) => u === "https://www.biozaz.com" || u.startsWith("https://www.biozaz.com/")
      );
    check("sitemap_canonical_https", sitemapOk, `urls=${locs.length}`);

    const robots = await get("/robots.txt");
    const robotsText = await robots.text();
    check(
      "robots_sitemap",
      robots.status === 200 && robotsText.includes("https://www.biozaz.com/sitemap.xml"),
      `status=${robots.status}`
    );
  } catch (error) {
    check("smoke_runner", false, error?.message || String(error));
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`SUMMARY total=${results.length} passed=${results.length - failed.length} failed=${failed.length}`);
  process.exit(failed.length ? 1 : 0);
})();
