import scanWebsite from "../../../../lib/websiteCrawler";
import { mapPageSpeed } from "../../../../lib/pagespeedMapper";
import { mapCrawlerData } from "../../../../lib/auditMapper";
import { generateAIAudit } from "../../../../lib/aiAuditGenerator";
import {
  getCachedPageSpeed,
  setCachedPageSpeed,
} from "../../../../lib/pagespeedCache";
import { NextResponse } from "next/server";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

async function fetchPageSpeed(url, strategy, apiKey) {
  console.log("[Audit] PageSpeed fetch:", strategy, "for", url);
  const cached = getCachedPageSpeed(url, strategy);
  if (cached) {
    console.log("[Audit] PageSpeed cache hit:", strategy);
    return cached.data || cached;
  }

  const base =
    "https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed";
  const categories = ["PERFORMANCE", "SEO", "ACCESSIBILITY", "BEST_PRACTICES"]
    .map((cat) => `category=${cat}`)
    .join("&");

  const response = await fetch(
    `${base}?url=${encodeURIComponent(url)}&strategy=${strategy}&${categories}${
      apiKey ? `&key=${apiKey}` : ""
    }`
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      `PageSpeed API error: ${error.error?.message || response.statusText}`
    );
  }

  const data = await response.json();
  if (data.error) {
    throw new Error(`PageSpeed API error: ${data.error.message}`);
  }
  console.log("[Audit] PageSpeed done:", strategy);
  setCachedPageSpeed(url, strategy, data);
  return data;
}

export async function POST(req) {
  const startTime = Date.now();
  console.log("[Audit] POST /api/audits/generate – request received");

  try {
    const body = await req.json();
    const { url, language = "bg" } = body;
    console.log("[Audit] Body parsed – url:", url, "language:", language);

    if (!url) {
      return NextResponse.json({ error: "URL required" }, { status: 400 });
    }

    const apiKey = process.env.PSI_API_KEY;
    console.log("[Audit] Step 1/4 – fetching PageSpeed (PSI_API_KEY:", apiKey ? "set" : "not set", ")...");

    let desktop, mobile;
    try {
      [desktop, mobile] = await Promise.all([
        fetchPageSpeed(url, "DESKTOP", apiKey),
        fetchPageSpeed(url, "MOBILE", apiKey),
      ]);
      console.log("[Audit] Step 1/4 – PageSpeed done in", Math.round((Date.now() - startTime) / 1000), "s");
    } catch (error) {
      if (error.message.includes("quota") || error.message.includes("429")) {
        return NextResponse.json(
          {
            error: "PageSpeed API quota exceeded",
            message:
              "Daily API limit reached. Try again tomorrow or set PSI_API_KEY.",
            details: error.message,
          },
          { status: 429 }
        );
      }
      console.error("[Audit] PageSpeed failed:", error.message);
      throw error;
    }

    console.log("[Audit] Step 2/4 – crawling website (max 8 pages)...");
    const crawlerPages = await scanWebsite(url, 8);
    console.log("[Audit] Step 2/4 – crawl done, pages:", crawlerPages?.length, "in", Math.round((Date.now() - startTime) / 1000), "s");

    const pageSpeed = mapPageSpeed(desktop, mobile);
    const crawler = mapCrawlerData(crawlerPages);

    console.log("[Audit] Step 3/4 – calling OpenAI (OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "set" : "NOT SET", ")...");
    const aiAudit = await generateAIAudit({
      url,
      pageSpeed,
      crawler,
      language,
    });
    console.log("[Audit] Step 3/4 – OpenAI done in", Math.round((Date.now() - startTime) / 1000), "s");

    console.log("[Audit] Step 4/4 – building response...");
    const auditData = {
      ...aiAudit,
      header: {
        ...aiAudit.header,
        analystName: "Кристиян Халачев",
        analystEmail: "office@appstetic.com",
        analystWebsite: "https://appstetic.com",
        website: url,
        date: new Date().toLocaleDateString("bg-BG"),
      },
      _debug: {
        pageSpeedScores: {
          performance: pageSpeed.performance,
          seo: pageSpeed.seoScore,
        },
        crawlerSummary: crawler.summary,
        technicalChecks: {
          https: pageSpeed.technical.https,
          mobileFriendly: pageSpeed.technical.mobileFriendly,
          robotsTxt: pageSpeed.technical.robotsTxt,
        },
      },
    };

    console.log("[Audit] Done in", Math.round((Date.now() - startTime) / 1000), "s");
    return NextResponse.json(
      { success: true, auditData },
      {
        headers: {
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      }
    );
  } catch (error) {
    console.error("[Audit] FAILED after", Math.round((Date.now() - startTime) / 1000), "s:", error?.message || error);
    if (error?.stack) console.error("[Audit] Stack:", error.stack);
    return NextResponse.json(
      {
        error: "Audit failed",
        message: error.message,
        details:
          process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
