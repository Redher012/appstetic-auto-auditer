import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data", "audits");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getFilePath(id) {
  const safeId = id.replace(/[^a-z0-9-_]/gi, "_").toLowerCase();
  return path.join(DATA_DIR, `${safeId}.json`);
}

export function listAudits() {
  ensureDataDir();
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"));
  const audits = [];
  for (const file of files) {
    try {
      const filePath = path.join(DATA_DIR, file);
      const content = JSON.parse(fs.readFileSync(filePath, "utf8"));
      audits.push({
        _id: content._id || path.basename(file, ".json"),
        header: content.header,
        summary: content.summary,
        createdAt: content.createdAt || content.header?.date,
        updatedAt: content.updatedAt || content.header?.date,
      });
    } catch (e) {
      console.error("Error reading audit file:", file, e.message);
    }
  }
  audits.sort((a, b) => {
    const dateA = new Date(a.updatedAt || a.createdAt || 0);
    const dateB = new Date(b.updatedAt || b.createdAt || 0);
    return dateB - dateA;
  });
  return audits;
}

export function getAudit(id) {
  ensureDataDir();
  const filePath = getFilePath(id);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (e) {
    console.error("Error reading audit:", id, e.message);
    return null;
  }
}

export function saveAudit(id, data) {
  ensureDataDir();
  const filePath = getFilePath(id);
  const now = new Date().toISOString();
  const existing = getAudit(id) || {};
  const payload = {
    ...data,
    _id: id,
    createdAt: existing.createdAt || now,
    updatedAt: now,
  };
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf8");
  return payload;
}

export function deleteAudit(id) {
  const filePath = getFilePath(id);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}
