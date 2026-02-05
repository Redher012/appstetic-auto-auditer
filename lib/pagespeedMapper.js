export function mapPageSpeed(desktop, mobile) {
  const d = desktop.lighthouseResult;
  const m = mobile.lighthouseResult;

  const dAudits = d.audits || {};
  const mAudits = m.audits || {};

  const getAuditStatus = (audit) => {
    if (!audit) return { exists: false, score: null, passed: null };
    return {
      exists: true,
      score: audit.score,
      passed: audit.score === 1,
      displayValue: audit.displayValue,
      description: audit.description,
      details: audit.details,
    };
  };

  return {
    performance: {
      desktop: Math.round((d.categories.performance.score ?? 0) * 100),
      mobile: Math.round((m.categories.performance.score ?? 0) * 100),
      metrics: {
        fcp: {
          desktop: dAudits["first-contentful-paint"]?.displayValue ?? "N/A",
          mobile: mAudits["first-contentful-paint"]?.displayValue ?? "N/A",
        },
        lcp: {
          desktop: dAudits["largest-contentful-paint"]?.displayValue ?? "N/A",
          mobile: mAudits["largest-contentful-paint"]?.displayValue ?? "N/A",
        },
        cls: {
          desktop: dAudits["cumulative-layout-shift"]?.displayValue ?? "N/A",
          mobile: mAudits["cumulative-layout-shift"]?.displayValue ?? "N/A",
        },
        tbt: {
          desktop: dAudits["total-blocking-time"]?.displayValue ?? "N/A",
          mobile: mAudits["total-blocking-time"]?.displayValue ?? "N/A",
        },
        speedIndex: {
          desktop: dAudits["speed-index"]?.displayValue ?? "N/A",
          mobile: mAudits["speed-index"]?.displayValue ?? "N/A",
        },
      },
    },
    seoScore: {
      desktop: Math.round((d.categories?.seo?.score ?? 0) * 100),
      mobile: Math.round((m.categories?.seo?.score ?? 0) * 100),
      accessibility: {
        desktop: Math.round((d.categories?.accessibility?.score ?? 0) * 100),
        mobile: Math.round((m.categories?.accessibility?.score ?? 0) * 100),
      },
      bestPractices: {
        desktop: Math.round((d.categories?.["best-practices"]?.score ?? 0) * 100),
        mobile: Math.round((m.categories?.["best-practices"]?.score ?? 0) * 100),
      },
    },
    technical: {
      https: getAuditStatus(dAudits["is-on-https"]),
      redirectsHttp: getAuditStatus(dAudits["redirects-http"]),
      robotsTxt: (() => {
        const audit = dAudits["robots-txt"];
        if (!audit) return { exists: false, score: null, passed: null };
        if (audit.score === null) {
          return { exists: false, score: null, passed: null, note: "No robots.txt file" };
        }
        return {
          exists: true,
          score: audit.score,
          passed: audit.score === 1,
          note: audit.score === 1 ? "Valid robots.txt" : "Invalid robots.txt",
        };
      })(),
      mobileFriendly: (() => {
        const audit = mAudits["viewport"];
        if (!audit) return { exists: false, score: null, passed: null };
        return {
          exists: true,
          score: audit.score,
          passed: audit.score === 1,
          displayValue: audit.displayValue,
          note: audit.score === 1 ? "Mobile viewport configured" : "Missing or incorrect viewport meta tag",
        };
      })(),
      hreflang: getAuditStatus(dAudits["hreflang"]),
      canonical: getAuditStatus(dAudits["canonical"]),
      structuredData: getAuditStatus(dAudits["structured-data"]),
      csp: getAuditStatus(dAudits["csp-xss"]),
      hsts: { exists: true, passed: false, note: "Check HSTS headers manually - not directly tested by PSI" },
    },
    seoAudits: {
      metaDescription: getAuditStatus(dAudits["meta-description"]),
      documentTitle: getAuditStatus(dAudits["document-title"]),
      crawlableLinks: getAuditStatus(dAudits["crawlable-anchors"]),
      linkText: getAuditStatus(dAudits["link-text"]),
      imageAlt: getAuditStatus(dAudits["image-alt"]),
      httpStatusCode: getAuditStatus(dAudits["http-status-code"]),
      isIndexable: getAuditStatus(dAudits["is-crawlable"]),
      tapTargets: getAuditStatus(mAudits["tap-targets"]),
      fontSize: getAuditStatus(mAudits["font-size"]),
    },
    accessibilityAudits: {
      ariaAttributes: getAuditStatus(dAudits["aria-valid-attr"]),
      ariaValues: getAuditStatus(dAudits["aria-valid-attr-value"]),
      buttonName: getAuditStatus(dAudits["button-name"]),
      colorContrast: getAuditStatus(dAudits["color-contrast"]),
      documentLang: getAuditStatus(dAudits["html-has-lang"]),
      formLabels: getAuditStatus(dAudits["label"]),
      linkName: getAuditStatus(dAudits["link-name"]),
      listItems: getAuditStatus(dAudits["list"]),
      heading: getAuditStatus(dAudits["heading-order"]),
    },
    opportunities: {
      images: {
        modernFormats: {
          ...getAuditStatus(mAudits["modern-image-formats"]),
          wastedBytes: mAudits["modern-image-formats"]?.details?.overallSavingsBytes || 0,
        },
        sizedCorrectly: {
          ...getAuditStatus(mAudits["uses-responsive-images"]),
          wastedBytes: mAudits["uses-responsive-images"]?.details?.overallSavingsBytes || 0,
        },
        optimized: {
          ...getAuditStatus(mAudits["uses-optimized-images"]),
          wastedBytes: mAudits["uses-optimized-images"]?.details?.overallSavingsBytes || 0,
        },
      },
      renderBlocking: {
        ...getAuditStatus(mAudits["render-blocking-resources"]),
        wastedMs: mAudits["render-blocking-resources"]?.details?.overallSavingsMs || 0,
      },
      unusedCss: {
        ...getAuditStatus(mAudits["unused-css-rules"]),
        wastedBytes: mAudits["unused-css-rules"]?.details?.overallSavingsBytes || 0,
      },
      unusedJs: {
        ...getAuditStatus(mAudits["unused-javascript"]),
        wastedBytes: mAudits["unused-javascript"]?.details?.overallSavingsBytes || 0,
      },
      textCompression: {
        ...getAuditStatus(mAudits["uses-text-compression"]),
        wastedBytes: mAudits["uses-text-compression"]?.details?.overallSavingsBytes || 0,
      },
    },
    diagnostics: {
      mainThreadWork: mAudits["mainthread-work-breakdown"]?.numericValue || 0,
      bootupTime: mAudits["bootup-time"]?.numericValue || 0,
      domSize: {
        totalElements: mAudits["dom-size"]?.details?.items?.[0]?.value || 0,
        depth: mAudits["dom-size"]?.details?.items?.[1]?.value || 0,
        maxChildren: mAudits["dom-size"]?.details?.items?.[2]?.value || 0,
      },
      lcpElement: mAudits["largest-contentful-paint-element"]?.details?.items?.[0],
      layoutShifts: mAudits["layout-shift-elements"]?.details?.items || [],
    },
    bestPracticesAudits: {
      errors: getAuditStatus(dAudits["errors-in-console"]),
      deprecated: getAuditStatus(dAudits["deprecations"]),
      imageAspectRatio: getAuditStatus(dAudits["image-aspect-ratio"]),
      imageResolution: getAuditStatus(dAudits["image-size-responsive"]),
      doctype: getAuditStatus(dAudits["doctype"]),
      charset: getAuditStatus(dAudits["charset"]),
    },
  };
}
