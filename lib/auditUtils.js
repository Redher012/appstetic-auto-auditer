/**
 * Extract domain ID from URL
 * Examples:
 * - https://appstetic.com -> appstetic
 * - https://www.appstetic.com -> appstetic
 * - appstetic.com -> appstetic
 * - appstetic.bg -> appstetic
 */
export function extractDomainId(url) {
  try {
    let domain = url.replace(/^https?:\/\//, "");
    domain = domain.replace(/^www\./, "");
    domain = domain.replace(/\/$/, "");
    const parts = domain.split(".");
    if (parts.length > 0) {
      return parts[0].toLowerCase();
    }
    return domain.toLowerCase();
  } catch (error) {
    console.error("Error extracting domain ID:", error);
    const match = url.match(/(?:https?:\/\/)?(?:www\.)?([^.\/]+)/);
    return match ? match[1].toLowerCase() : "unknown";
  }
}
