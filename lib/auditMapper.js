export function mapCrawlerData(pages) {
  let brokenLinksCount = 0;
  let missingAltCount = 0;
  let pagesWithMultipleH1 = 0;
  let pagesWithoutH1 = 0;
  let pagesWithoutMeta = 0;

  const examples = {
    brokenLinks: [],
    missingAltImages: [],
    multipleH1Pages: [],
    missingH1Pages: [],
    missingMetaPages: [],
  };

  pages.forEach((page) => {
    brokenLinksCount += page.brokenLinks.length;
    missingAltCount += page.missingAltImages.length;

    if (page.semantics.multipleH1) {
      pagesWithMultipleH1++;
      examples.multipleH1Pages.push({ url: page.url, h1s: page.h1 });
    }

    if (page.semantics.missingH1) {
      pagesWithoutH1++;
      examples.missingH1Pages.push(page.url);
    }

    if (page.semantics.missingMetaDescription) {
      pagesWithoutMeta++;
      examples.missingMetaPages.push(page.url);
    }

    if (page.brokenLinks.length > 0 && examples.brokenLinks.length < 3) {
      examples.brokenLinks.push(...page.brokenLinks.slice(0, 3 - examples.brokenLinks.length));
    }

    if (page.missingAltImages.length > 0 && examples.missingAltImages.length < 3) {
      examples.missingAltImages.push(...page.missingAltImages.slice(0, 3 - examples.missingAltImages.length));
    }
  });

  const totalImages = pages.reduce((sum, p) => sum + p.images.length, 0);

  const result = {
    pagesScanned: pages.length,
    brokenLinksCount,
    missingAltCount,
    pagesWithMultipleH1,
    pagesWithoutH1,
    pagesWithoutMeta,
    summary: {
      totalImages,
      totalLinks: pages.reduce((sum, p) => sum + p.links.length, 0),
      imagesWithoutAlt: missingAltCount,
      percentMissingAlt: totalImages > 0 ? Math.round((missingAltCount / totalImages) * 100) : 0,
      seoHealth: {
        metaDescriptions: {
          total: pages.length,
          missing: pagesWithoutMeta,
          percentage: pages.length ? Math.round(((pages.length - pagesWithoutMeta) / pages.length) * 100) : 0,
        },
        h1Structure: {
          total: pages.length,
          correct: pages.length - pagesWithMultipleH1 - pagesWithoutH1,
          multipleH1: pagesWithMultipleH1,
          missingH1: pagesWithoutH1,
          percentage: pages.length
            ? Math.round(((pages.length - pagesWithMultipleH1 - pagesWithoutH1) / pages.length) * 100)
            : 0,
        },
        brokenLinks: {
          total: brokenLinksCount,
          severity:
            brokenLinksCount === 0 ? "none" : brokenLinksCount < 5 ? "low" : brokenLinksCount < 20 ? "medium" : "high",
        },
      },
    },
    examples,
    pages: pages.map((p) => ({
      url: p.url,
      title: p.title,
      metaDescription: p.metaDescription,
      h1: p.h1,
      h2: p.h2.slice(0, 5),
      semantics: p.semantics,
      imageCount: p.images.length,
      missingAltCount: p.missingAltImages.length,
      brokenLinksCount: p.brokenLinks.length,
    })),
  };

  return result;
}
