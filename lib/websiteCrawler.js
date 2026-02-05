import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

function normalizeUrl(urlString, baseUrl) {
  try {
    const url = new URL(urlString, baseUrl);
    url.pathname = decodeURIComponent(url.pathname);
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
    }
    url.hash = "";
    url.search = "";
    return url.href;
  } catch (e) {
    return null;
  }
}

export default async function scanWebsite(url, maxPages = 10, screenshotDir = "./screenshots") {
  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--no-first-run",
      "--no-zygote",
      "--single-process",
    ],
    timeout: 30000,
  });
  const page = await browser.newPage();
  page.setDefaultNavigationTimeout(10000);
  page.setDefaultTimeout(10000);

  const visited = new Set();
  const baseUrl = normalizeUrl(url, url);
  const queue = [baseUrl];
  const results = [];

  async function checkLink(link) {
    try {
      const timeout = process.env.NODE_ENV === "production" ? 3000 : 5000;
      const response = await page.goto(link, { waitUntil: "domcontentloaded", timeout });
      return response ? response.status() : 200;
    } catch {
      return "broken";
    }
  }

  while (queue.length > 0 && visited.size < maxPages) {
    const currentUrl = queue.shift();
    const normalizedUrl = normalizeUrl(currentUrl, baseUrl);
    if (!normalizedUrl || visited.has(normalizedUrl)) continue;

    visited.add(normalizedUrl);

    try {
      await page.goto(normalizedUrl, { waitUntil: "domcontentloaded", timeout: 10000 });

      const takeScreenshots = process.env.NODE_ENV !== "production";
      const safeFileName = normalizedUrl.replace(/[^a-z0-9]/gi, "_").toLowerCase().substring(0, 100);
      const screenshotPath = path.join(screenshotDir, `${safeFileName}.png`);

      if (takeScreenshots) {
        try {
          await page.screenshot({ path: screenshotPath, fullPage: false, timeout: 5000 });
        } catch (_) {}
      }

      const data = await page.evaluate(() => {
        const images = Array.from(document.querySelectorAll("img")).map((img) => ({ src: img.src, alt: img.alt }));
        const links = Array.from(document.querySelectorAll("a[href]")).map((a) => a.href);
        return {
          h1: Array.from(document.querySelectorAll("h1")).map((el) => el.innerText.trim()),
          h2: Array.from(document.querySelectorAll("h2")).map((el) => el.innerText.trim()),
          title: document.title,
          metaDescription: document.querySelector('meta[name="description"]')?.content,
          images,
          links,
          missingAltImages: images.filter((img) => !img.alt || img.alt.trim() === "").map((img) => img.src),
          semantics: {
            missingH1: document.querySelectorAll("h1").length === 0,
            multipleH1: document.querySelectorAll("h1").length > 1,
            missingMetaDescription: !document.querySelector('meta[name="description"]'),
          },
        };
      });

      const baseOrigin = new URL(baseUrl).origin;
      const internalLinks = data.links
        .filter((l) => {
          try {
            return new URL(l).origin === baseOrigin;
          } catch {
            return false;
          }
        })
        .map((l) => normalizeUrl(l, baseUrl))
        .filter((l) => l && !visited.has(l));

      const brokenLinks = [];
      const maxLinksToCheck = process.env.NODE_ENV === "production" ? 3 : 5;
      for (const link of internalLinks.slice(0, maxLinksToCheck)) {
        if (!link) continue;
        const status = await checkLink(link);
        if (status === "broken" || (typeof status === "number" && status >= 400)) {
          brokenLinks.push(link);
        }
      }

      results.push({
        url: normalizedUrl,
        screenshot: takeScreenshots ? screenshotPath : null,
        ...data,
        brokenLinks,
      });

      const newLinks = internalLinks.filter((l) => l && !visited.has(l));
      if (newLinks.length > 0) {
        const maxQueueSize = maxPages * 2;
        const linksToAdd = newLinks.slice(0, Math.max(0, maxQueueSize - queue.length));
        queue.push(...linksToAdd);
      }
    } catch (err) {
      console.error(`[Crawler] Failed ${normalizedUrl}:`, err.message);
    }
  }

  await browser.close();
  return results;
}
