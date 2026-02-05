import fs from "fs";
import path from "path";
import crypto from "crypto";

const CACHE_DIR = path.join(process.cwd(), ".cache", "pagespeed");
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function getCacheKey(url, strategy) {
  return crypto.createHash("md5").update(`${url}_${strategy}`).digest("hex");
}

function getCachePath(cacheKey) {
  return path.join(CACHE_DIR, `${cacheKey}.json`);
}

export function getCachedPageSpeed(url, strategy) {
  const cacheKey = getCacheKey(url, strategy);
  const cachePath = getCachePath(cacheKey);

  if (!fs.existsSync(cachePath)) {
    return null;
  }

  try {
    const cached = JSON.parse(fs.readFileSync(cachePath, "utf8"));
    const age = Date.now() - cached.timestamp;

    if (age > CACHE_DURATION) {
      fs.unlinkSync(cachePath);
      return null;
    }
    return { data: cached.data, timestamp: cached.timestamp };
  } catch (error) {
    console.error("Cache read error:", error);
    return null;
  }
}

export function setCachedPageSpeed(url, strategy, data) {
  const cacheKey = getCacheKey(url, strategy);
  const cachePath = getCachePath(cacheKey);

  try {
    fs.writeFileSync(
      cachePath,
      JSON.stringify(
        { timestamp: Date.now(), url, strategy, data },
        null,
        2
      )
    );
  } catch (error) {
    console.error("Cache write error:", error);
  }
}
