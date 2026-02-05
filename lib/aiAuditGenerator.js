// lib/aiAuditGenerator.js - SIMPLIFIED AND FIXED
import OpenAI from "openai";

function getOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY environment variable is required");
  return new OpenAI({ apiKey: key });
}

export async function generateAIAudit(payload) {
  console.log("[AI Generator] Starting AI audit generation...");

  const { url, pageSpeed, crawler, language } = payload;

  console.log(`[AI Generator] Input received:`, {
    url,
    language,
    performanceMobile: pageSpeed.performance.mobile,
    seoScore: pageSpeed.seoScore.mobile,
    crawlerPages: crawler.pagesScanned,
  });

  // Create specific findings summary
  // Smart mobile viewport detection: if mobile performance is excellent (90%+),
  // the site is likely mobile-friendly even if viewport audit fails
  const mobilePerformanceScore = pageSpeed.performance.mobile;
  const viewportAuditPassed = pageSpeed.technical.mobileFriendly.passed;
  const hasMobileViewport =
    viewportAuditPassed !== null
      ? viewportAuditPassed
      : mobilePerformanceScore >= 90; // Trust high performance as mobile-friendly indicator

  const findings = {
    // Technical
    hasHttps: pageSpeed.technical.https.passed,
    hasMobileViewport: hasMobileViewport,
    hasRobotsTxt: pageSpeed.technical.robotsTxt.exists,
    robotsTxtValid: pageSpeed.technical.robotsTxt.passed,

    // Performance
    mobilePerformanceScore: pageSpeed.performance.mobile,
    desktopPerformanceScore: pageSpeed.performance.desktop,
    mobileLCP: pageSpeed.performance.metrics.lcp.mobile,
    desktopLCP: pageSpeed.performance.metrics.lcp.desktop,
    mobileCLS: pageSpeed.performance.metrics.cls.mobile,
    mobileSpeedIndex: pageSpeed.performance.metrics.speedIndex.mobile,

    // SEO
    seoScore: pageSpeed.seoScore.mobile,
    accessibilityScore: pageSpeed.seoScore.accessibility.mobile,

    // Content / structure issues
    missingAltImages: crawler.missingAltCount,
    totalImages: crawler.summary.totalImages,
    percentMissingAlt: crawler.summary.percentMissingAlt,
    brokenLinks: crawler.brokenLinksCount,
    pagesWithMultipleH1: crawler.pagesWithMultipleH1,
    pagesWithoutH1: crawler.pagesWithoutH1,
    pagesWithoutMeta: crawler.pagesWithoutMeta,

    // Higher-level SEO health derived from the crawler
    seoHealth: crawler.summary.seoHealth,

    // Concrete examples for context (URLs, headings, etc.)
    examples: crawler.examples,

    // Very small overview of pages (titles/meta) to help with siteType/audience
    pagesOverview: crawler.pages.slice(0, 5),

    // Opportunities
    imageOptimizationSavings: Math.round(
      pageSpeed.opportunities.images.modernFormats.wastedBytes / 1024
    ),
    renderBlockingSavings: pageSpeed.opportunities.renderBlocking.wastedMs,
    unusedJsSavings: Math.round(
      pageSpeed.opportunities.unusedJs.wastedBytes / 1024
    ),
  };

  const prompt = `You are a professional website auditor working for AppStetic, a web development agency. Your goal is to create a compelling audit report that converts readers into customers by showing them:
1. How their website issues are costing them money (lost conversions, poor SEO rankings, bad user experience)
2. Clear, actionable solutions that AppStetic can provide
3. The business impact of fixing each issue (ROI, improved conversions, better rankings)

Analyze this data and create a practical, business-friendly audit report in ${language} that emphasizes business value and conversion opportunities.

WEBSITE: ${url}

FINDINGS:
${JSON.stringify(findings, null, 2)}

RULES:
1. You MUST base every point strictly on the data in FINDINGS (metrics, seoHealth, examples, pagesOverview). You can explain implications (e.g. missing alt text harms accessibility), but never invent problems that are not supported.
2. If hasHttps is true → DO NOT mention HTTPS issues.
3. If hasMobileViewport is false AND mobilePerformanceScore < 85 → This IS a critical issue, mention it clearly. BUT if mobilePerformanceScore >= 85, the site is clearly mobile-friendly despite viewport audit, so DO NOT flag viewport as an issue (the audit may be wrong or the site uses responsive CSS effectively).
4. If hasRobotsTxt is false → robots.txt doesn't exist (this is optional, not critical).
5. If robotsTxtValid is false → robots.txt exists but has errors (this IS an issue and should go to mustFix).
6. Use actual numbers: ${
    findings.missingAltImages
  } images missing alt, not "some images". Always include concrete counts and percentages from FINDINGS where available.
7. Focus on mobile performance if mobilePerformanceScore < 70 or mobileLCP > 3 seconds. Explain how this affects user experience (slow loading, especially on mobile).
8. Reference actual savings: ${
    findings.imageOptimizationSavings
  }KB image optimization, renderBlockingSavings (ms) and unusedJsSavings (KB) when talking about performance improvements.
9. Use crawler.seoHealth and examples to describe heading/meta issues and missing alt text in a concrete way (e.g. how many pages are affected, what typical pages look like).
10. The overall tone must be clear and actionable for a non-technical business owner: explain what each issue means in simple words and what benefit they get from fixing it.
11. COMPANY CONTEXT: AppStetic is a WEB DEVELOPMENT AGENCY (not just SEO). Generate 3-4 services that match a web dev agency: Web Design, Web Development, Landing Page Creation, and Technical SEO/Performance Optimization. Make services relevant to the actual issues found in the audit.
12. CONVERSION FOCUS: Connect every issue to business impact:
    - Slow performance = lost customers (53% of mobile users abandon sites that take >3s to load)
    - Missing alt text = lost SEO traffic = lost potential customers
    - Poor mobile experience = lost mobile conversions (60%+ of traffic is mobile)
    - Broken links = lost trust = lost sales
    - Multiple H1s = poor SEO = lower rankings = less organic traffic
13. Make recommendations compelling by showing the cost of inaction and the value of fixing issues. Use specific numbers from the findings to make it credible.
14. In "expectedEffect" section, focus on business outcomes: "Increased organic traffic by X%", "Improved conversion rate", "Better user experience leading to more sales", etc.

CONTENT REQUIREMENTS (VERY IMPORTANT):
- All array fields (summary.scores, summary.topImprovements, summary.expectedEffect, design, seoTechnical, seoBasics, ux, contentTrust.contentIssues, actionPlan.mustFix, actionPlan.shouldFix, actionPlan.growthIdeas, services) MUST contain at least 1 item. Prefer 3–5 short, concrete items when there are issues in the data.
- You MUST replace all placeholder/example texts with REAL, specific content derived from FINDINGS.
- For every problem you list, make sure it is clearly traceable to specific data (a metric, count or boolean) from FINDINGS.
- AVOID REPETITION: If the same issue appears in multiple sections, frame it differently:
  * In "summary.topImprovements": Focus on business impact (e.g., "69 images without alt = lost SEO traffic")
  * In "design": Focus on visual/UX impact (e.g., "Missing alt text hurts accessibility and user trust")
  * In "seoBasics": Focus on SEO technical impact (e.g., "33% of images missing alt attributes affects search visibility")
  * In "contentTrust.contentIssues": Focus on trust/credibility impact (e.g., "Incomplete image metadata reduces site professionalism")
  * In "actionPlan": Focus on actionable steps (e.g., "Add alt text to 69 images to improve SEO and accessibility")
- Each section should have a unique angle/perspective on the same data.

Return ONLY valid JSON with this EXACT structure (no markdown, no explanations):

{
  "header": {
    "businessName": "",
    "ownerName": "",
    "website": "${url}",
    "logo": "",
    "date": "${new Date().toLocaleDateString("bg-BG")}",
    "readingTime": "${
      mobilePerformanceScore < 70 || findings.missingAltImages > 50
        ? "5-7 minutes"
        : "3-5 minutes"
    }",
    "analystName": "Кристиян Халачев",
    "analystEmail": "office@appstetic.com",
    "analystWebsite": "https://appstetic.com"
  },
  "summary": {
  "siteType": "Describe the type of website based on URL/content and pagesOverview (in 1 clear sentence)",
  "audience": "Describe who the site is primarily targeting based on URL/content and pagesOverview (in 1 clear sentence)",
    "scores": [
      { "label": "Performance", "value": "${
        findings.mobilePerformanceScore
      }%" },
      { "label": "SEO", "value": "${findings.seoScore}%" },
      { "label": "Accessibility", "value": "${findings.accessibilityScore}%" }
    ],
    "topImprovements": [
      "List 3-5 REAL issues from findings with SPECIFIC numbers. ${
        mobilePerformanceScore >= 85
          ? "IMPORTANT: Do NOT include viewport issues if mobile performance is excellent (85%+)."
          : ""
      }"
    ],
    "expectedEffect": [
      "Realistic business benefits from fixing these specific issues. Focus on: increased traffic, better conversions, improved user experience, higher search rankings. Use specific numbers when possible (e.g., '15-25% increase in mobile conversions', '20-30% faster page load = lower bounce rate')."
    ]
  },
  "design": [
    {
      "issue": "Short title focusing on visual/UX impact (e.g. 'Weak visual hierarchy', 'Inconsistent branding', 'Poor accessibility indicators')",
      "problem": "2–3 sentences explaining HOW this affects users visually/experientially. Focus on first impressions, trust, clarity. If mentioning missing alt text, frame as 'accessibility barrier' or 'reduces user trust', NOT as SEO issue. Be specific about visual/UX consequences."
    }
  ],
  "seoTechnical": [
    {
      "label": "HTTPS",
      "value": "${findings.hasHttps ? "Активен ✓" : "Липсва ✗"}",
      "status": "${findings.hasHttps ? "ok" : "error"}",
      "note": ""
    },
    {
      "label": "Mobile Viewport",
      "value": "${
        findings.hasMobileViewport
          ? "Конфигуриран ✓"
          : mobilePerformanceScore >= 85
          ? "Оптимизиран (висока производителност) ✓"
          : "Липсва ✗"
      }",
      "status": "${
        findings.hasMobileViewport || mobilePerformanceScore >= 85
          ? "ok"
          : "error"
      }",
      "note": "${
        findings.hasMobileViewport || mobilePerformanceScore >= 85
          ? ""
          : "Критична грешка за мобилно SEO"
      }"
    },
    {
      "label": "robots.txt",
      "value": "${
        findings.hasRobotsTxt
          ? findings.robotsTxtValid
            ? "Валиден ✓"
            : "Невалиден ⚠"
          : "Липсва"
      }",
      "status": "${
        !findings.hasRobotsTxt
          ? "warning"
          : findings.robotsTxtValid
          ? "ok"
          : "error"
      }",
      "note": "${
        !findings.hasRobotsTxt
          ? "Препоръчително, но не критично"
          : findings.robotsTxtValid
          ? ""
          : "Файлът съществува, но има грешки"
      }"
    },
    {
      "label": "Meta описания",
      "value": "${
        findings.pagesWithoutMeta === 0
          ? "Всички страници имат meta описания ✓"
          : findings.pagesWithoutMeta + " страници без meta описание"
      }",
      "status": "${findings.pagesWithoutMeta === 0 ? "ok" : "warning"}",
      "note": ""
    }
  ],
  "seoBasics": [
    {
      "status": "${findings.pagesWithMultipleH1 > 0 ? "warning" : "ok"}",
      "text": "${
        findings.pagesWithMultipleH1 === 0
          ? "Всички страници имат правилна H1 структура ✓"
          : findings.pagesWithMultipleH1 +
            " страници имат множество H1 тагове - това обърква търсачките при определяне на основната тема"
      }"
    },
    {
      "status": "${findings.pagesWithoutH1 > 0 ? "error" : "ok"}",
      "text": "${
        findings.pagesWithoutH1 === 0
          ? "Всички страници имат H1 таг ✓"
          : findings.pagesWithoutH1 +
            " страници без H1 таг - липсва основно заглавие за SEO"
      }"
    },
    {
      "status": "${findings.missingAltImages > 0 ? "error" : "ok"}",
      "text": "${
        findings.missingAltImages === 0
          ? "Всички изображения имат alt атрибути ✓"
          : findings.percentMissingAlt +
            "% от изображенията (" +
            findings.missingAltImages +
            " от " +
            findings.totalImages +
            ") нямат alt текст - загуба на потенциален SEO трафик от image search"
      }"
    },
    {
      "status": "${findings.brokenLinks > 0 ? "error" : "ok"}",
      "text": "${
        findings.brokenLinks === 0
          ? "Няма счупени линкове ✓"
          : findings.brokenLinks +
            " счупени линка - вреди на SEO и потребителското изживяване"
      }"
    }
  ],
  "semantics": {
    "headings": {
      "h1Count": ${findings.pagesWithMultipleH1 + findings.pagesWithoutH1},
      "issues": [
        "${
          findings.pagesWithMultipleH1 > 0
            ? findings.pagesWithMultipleH1 +
              " страници имат множество H1 тагове" +
              (findings.examples.multipleH1Pages.length > 0
                ? ": " +
                  findings.examples.multipleH1Pages
                    .slice(0, 2)
                    .map((p) => p.url)
                    .join(", ")
                : "") +
              "."
            : ""
        }",
        "${
          findings.pagesWithoutH1 > 0
            ? findings.pagesWithoutH1 +
              " страница" +
              (findings.pagesWithoutH1 > 1 ? "и" : "") +
              " без H1 таг" +
              (findings.examples.missingH1Pages.length > 0
                ? ": " + findings.examples.missingH1Pages.slice(0, 2).join(", ")
                : "") +
              "."
            : ""
        }"
      ].filter(i => i.trim() !== '')
    },
    "landmarks": {
      "header": true,
      "main": true,
      "footer": true,
      "nav": false
    },
    "ariaIssues": []
  },
  "ux": [
    {
      "title": "Short UX issue title focusing on user impact (e.g. 'Slow mobile experience loses customers', 'Navigation confusion reduces conversions')",
      "issue": "2–3 sentences describing HOW this impacts the user journey and conversions. Use specific metrics: '${
        findings.mobileLCP
      } LCP means ${
    mobilePerformanceScore < 70 ? "53% of users abandon" : "users wait too long"
  }'. Connect to business: 'This leads to lost sales because...'. ${
    mobilePerformanceScore >= 85
      ? "IMPORTANT: Do NOT mention viewport issues if mobile performance is excellent (85%+)."
      : mobilePerformanceScore < 85 && !findings.hasMobileViewport
      ? "You can mention viewport if mobile performance is also poor."
      : ""
  }"
    }
  ],
  "contentTrust": {
    "contentIssues": [
      "List only REAL issues from findings, but frame them from a TRUST/CREDIBILITY perspective. Instead of repeating technical details, focus on how these issues affect user trust and site professionalism. For example: 'Incomplete content metadata reduces site credibility' instead of '69 images missing alt'. Be creative but factual."
    ],
    "trustSignals": [
      { "label": "HTTPS активен", "status": ${findings.hasHttps} },
      { "label": "Мобилна оптимизация", "status": ${
        findings.hasMobileViewport || mobilePerformanceScore >= 85
      } },
      { "label": "Без счупени линкове", "status": ${
        findings.brokenLinks === 0
      } }
    ]
  },
  "actionPlan": {
    "mustFix": [
      "Only critical issues: ${
        mobilePerformanceScore < 85 && !findings.hasMobileViewport
          ? "missing viewport (if mobile performance is also poor), "
          : ""
      }invalid robots.txt, broken links, missing H1 on pages, very poor mobile performance (< 70%). Each bullet should start with the issue and briefly state the impact. ${
    mobilePerformanceScore >= 85
      ? "IMPORTANT: Do NOT include viewport issues if mobile performance is excellent (85%+)."
      : ""
  }"
    ],
    "shouldFix": [
      "Important but not critical: slow LCP, missing alt, multiple H1s, image optimization. Each bullet should explain priority and expected improvement."
    ],
    "growthIdeas": [
      "Nice to have: advanced improvements (e.g. structured data, richer content for key pages, A/B testing ideas). Tie them to the site's current situation."
    ]
  },
  "services": [
    {
      "title": "Уеб Дизайн и Брандиране",
      "description": "Създаване на модерен, привлекателен дизайн, който отразява уникалната ви идентичност и подобрява потребителското изживяване. Професионалният дизайн увеличава доверието и конверсиите с до 30%. Включва визуална хармония, консистентност и професионален външен вид, който привлича и задържа клиенти."
    },
    {
      "title": "Разработка на Уебсайтове",
      "description": "Пълноценна разработка на уебсайтове с фокус върху производителност, мобилна оптимизация и техническа точност. Използваме най-новите технологии за бързо зареждане (под 2 секунди), което намалява напусканията с до 50% и подобрява конверсиите. Включва пълна мобилна оптимизация, тъй като над 60% от трафикът идва от мобилни устройства."
    },
    {
      "title": "Създаване на Landing Pages",
      "description": "Професионални целеви страници, оптимизирани за конверсии. Включва A/B тестване, оптимизация на формуляри и ясни призиви за действие. Добре направените landing pages увеличават конверсиите с 20-40% спрямо обикновени страници. Идеално за рекламни кампании и специални оферти."
    },
    {
      "title": "Техническа Оптимизация и SEO",
      "description": "Подобряване на техническото SEO, производителността и достъпността на сайта. Решаване на конкретните проблеми от този одит, включително подобряване на скоростта на зареждане (което подобрява Google Rankings), мобилна оптимизация, и технически подобрения. Техническата оптимизация може да увеличи органичния трафик с 25-50%."
    }
  ]
}

IMPORTANT: Respond with ONLY the JSON object. No markdown formatting, no \`\`\`json tags, just pure JSON.`;

  try {
    const res = await getOpenAI().chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a technical auditor. You analyze data and report only factual findings. You never invent problems. You always use exact numbers from the data provided. Respond ONLY with valid JSON, no markdown formatting.`,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.15,
      response_format: { type: "json_object" },
    });

    const content = res.choices[0].message.content;
    console.log("[AI Generator] ✓ AI response received");
    console.log(`[AI Generator] Response length: ${content.length} characters`);

    // Parse and validate
    const parsed = JSON.parse(content);
    console.log(`[AI Generator] ✓ JSON parsed successfully`);

    // Ensure all required keys exist
    const requiredKeys = [
      "header",
      "summary",
      "design",
      "seoTechnical",
      "seoBasics",
      "semantics",
      "ux",
      "contentTrust",
      "actionPlan",
      "services",
    ];
    for (const key of requiredKeys) {
      if (!parsed[key]) {
        console.warn(
          `[AI Generator] ⚠ Missing key: ${key}, adding empty structure`
        );
        parsed[key] = Array.isArray(parsed[key]) ? [] : {};
      }
    }

    console.log(`[AI Generator] Final audit structure:`, {
      summary: {
        siteType: parsed.summary?.siteType ? "✓" : "✗",
        audience: parsed.summary?.audience ? "✓" : "✗",
        scores: parsed.summary?.scores?.length || 0,
        topImprovements: parsed.summary?.topImprovements?.length || 0,
        expectedEffect: parsed.summary?.expectedEffect?.length || 0,
      },
      design: parsed.design?.length || 0,
      seoTechnical: parsed.seoTechnical?.length || 0,
      seoBasics: parsed.seoBasics?.length || 0,
      ux: parsed.ux?.length || 0,
      contentTrust: {
        contentIssues: parsed.contentTrust?.contentIssues?.length || 0,
        trustSignals: parsed.contentTrust?.trustSignals?.length || 0,
      },
      services: parsed.services?.length || 0,
      actionPlan: {
        mustFix: parsed.actionPlan?.mustFix?.length || 0,
        shouldFix: parsed.actionPlan?.shouldFix?.length || 0,
        growthIdeas: parsed.actionPlan?.growthIdeas?.length || 0,
      },
    });

    // Check for repetition
    const allTexts = [
      ...(parsed.summary?.topImprovements || []),
      ...(parsed.design?.map((d) => d.issue + d.problem) || []),
      ...(parsed.seoBasics?.map((s) => s.text) || []),
      ...(parsed.contentTrust?.contentIssues || []),
      ...(parsed.actionPlan?.mustFix || []),
      ...(parsed.actionPlan?.shouldFix || []),
    ];

    const issueCounts = {};
    allTexts.forEach((text) => {
      const key = text.toLowerCase().replace(/\d+/g, "X").substring(0, 50);
      issueCounts[key] = (issueCounts[key] || 0) + 1;
    });

    const repeatedIssues = Object.entries(issueCounts).filter(
      ([_, count]) => count > 2
    );
    if (repeatedIssues.length > 0) {
      console.warn(
        `[AI Generator] ⚠ Potential repetition detected:`,
        repeatedIssues.slice(0, 3)
      );
    }

    return parsed;
  } catch (error) {
    console.error("AI Audit Generation Error:", error);
    throw error;
  }
}

export async function editAIAudit(
  currentAudit,
  userInstructions,
  language = "bg"
) {
  console.log("[AI Editor] Starting AI audit edit...");

  console.log(`[AI Editor] Input received:`, {
    auditId: currentAudit._id || currentAudit.header?.website,
    language,
    instructionsLength: userInstructions.length,
  });

  // Extract the JSON schema structure from the current audit
  const schemaExample = {
    header: {
      businessName: "string",
      ownerName: "string",
      website: "string",
      logo: "string",
      date: "string",
      readingTime: "string",
      analystName: "string",
      analystEmail: "string",
      analystWebsite: "string",
    },
    summary: {
      siteType: "string",
      audience: "string",
      scores: [{ label: "string", value: "string" }],
      topImprovements: ["string"],
      expectedEffect: ["string"],
    },
    design: [{ issue: "string", problem: "string" }],
    seoTechnical: [
      {
        label: "string",
        value: "string",
        status: "ok|error|warning",
        note: "string",
      },
    ],
    seoBasics: [{ status: "ok|error|warning", text: "string" }],
    semantics: {
      headings: { h1Count: "number", issues: ["string"] },
      landmarks: {
        header: "boolean",
        main: "boolean",
        footer: "boolean",
        nav: "boolean",
      },
      ariaIssues: ["string"],
    },
    ux: [{ title: "string", issue: "string" }],
    contentTrust: {
      contentIssues: ["string"],
      trustSignals: [{ label: "string", status: "boolean" }],
    },
    actionPlan: {
      mustFix: ["string"],
      shouldFix: ["string"],
      growthIdeas: ["string"],
    },
    services: [{ title: "string", description: "string" }],
  };

  const prompt = `You are a professional website auditor working for AppStetic. You are editing an existing audit report based on user instructions.

CURRENT AUDIT DATA:
${JSON.stringify(currentAudit, null, 2)}

USER INSTRUCTIONS:
${userInstructions}

YOUR TASK:
1. Analyze the current audit data structure
2. Apply the user's instructions to modify the audit
3. Return the EXACT SAME JSON structure with your modifications
4. Maintain all required fields and data types
5. Keep the same language (${language})
6. Preserve data that the user didn't ask to change

IMPORTANT RULES:
- Return ONLY valid JSON matching the exact structure above
- Keep the same object keys and array structures
- If user asks to change specific text, update only that text
- If user asks to add items, add them to the appropriate arrays
- If user asks to remove items, remove them from arrays
- Maintain all required fields (header, summary, design, seoTechnical, seoBasics, ux, contentTrust, actionPlan, services)
- Keep status values as: "ok", "error", or "warning" (not "success")
- Keep all boolean values as true/false
- Preserve the website URL and other identifying information unless explicitly asked to change
- If editing date, use the same format: ${new Date().toLocaleDateString(
    "bg-BG"
  )}

JSON SCHEMA REFERENCE:
${JSON.stringify(schemaExample, null, 2)}

Return ONLY the complete JSON object with your modifications. No markdown, no explanations, just pure JSON.`;

  try {
    const res = await getOpenAI().chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a technical auditor editor. You modify existing audit reports based on user instructions while maintaining the exact JSON structure. You preserve unchanged data and only modify what the user requests. Respond ONLY with valid JSON, no markdown formatting.`,
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const content = res.choices[0].message.content;
    console.log("[AI Editor] ✓ AI response received");
    console.log(`[AI Editor] Response length: ${content.length} characters`);

    // Parse and validate
    const parsed = JSON.parse(content);
    console.log(`[AI Editor] ✓ JSON parsed successfully`);

    // Ensure all required keys exist (merge with current audit to preserve structure)
    const requiredKeys = [
      "header",
      "summary",
      "design",
      "seoTechnical",
      "seoBasics",
      "semantics",
      "ux",
      "contentTrust",
      "actionPlan",
      "services",
    ];

    for (const key of requiredKeys) {
      if (!parsed[key]) {
        console.warn(
          `[AI Editor] ⚠ Missing key: ${key}, preserving from original`
        );
        // Preserve original structure if AI didn't include it
        if (currentAudit[key]) {
          parsed[key] = currentAudit[key];
        } else {
          // Default structure if original also doesn't have it
          parsed[key] = Array.isArray(currentAudit[key]) ? [] : {};
        }
      }
    }

    // Ensure header has all required fields
    if (!parsed.header.website && currentAudit.header?.website) {
      parsed.header.website = currentAudit.header.website;
    }
    if (!parsed.header.date) {
      parsed.header.date = new Date().toLocaleDateString("bg-BG");
    }
    if (!parsed.header.analystName) {
      parsed.header.analystName =
        currentAudit.header?.analystName || "Кристиян Халачев";
    }
    if (!parsed.header.analystEmail) {
      parsed.header.analystEmail =
        currentAudit.header?.analystEmail || "office@appstetic.com";
    }
    if (!parsed.header.analystWebsite) {
      parsed.header.analystWebsite =
        currentAudit.header?.analystWebsite || "https://appstetic.com";
    }

    // Preserve _id if it exists
    if (currentAudit._id) {
      parsed._id = currentAudit._id;
    }

    console.log(`[AI Editor] ✓ Audit edit complete`);

    return parsed;
  } catch (error) {
    console.error("AI Audit Edit Error:", error);
    throw error;
  }
}
