import fs from "node:fs/promises";
import path from "node:path";

const writes = new Map();

function absolute(relativePath) {
  return path.join(process.cwd(), relativePath);
}

export async function readLocalJson(relativePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(absolute(relativePath), "utf8"));
  } catch (error) {
    if (error?.code === "ENOENT") return fallback;
    throw error;
  }
}

export function writeLocalJson(relativePath, value) {
  const previous = writes.get(relativePath) || Promise.resolve();
  const next = previous.then(async () => {
    const target = absolute(relativePath);
    await fs.mkdir(path.dirname(target), { recursive: true });
    const temporary = `${target}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
    await fs.rename(temporary, target);
  });
  writes.set(relativePath, next.catch(() => {}));
  return next;
}

