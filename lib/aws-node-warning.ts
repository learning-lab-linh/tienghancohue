/** AWS SDK v3 emits this on Node 20; Next.js dev treats process warnings as a page overlay. */
const AWS_NODE_WARNING = "NodeVersionSupportWarning";

export function isAwsSdkNodeVersionWarning(warning: unknown, type?: unknown) {
  if (type === AWS_NODE_WARNING) return true;
  if (typeof warning === "string") {
    return warning.includes(AWS_NODE_WARNING) || /AWS SDK for JavaScript \(v3\).*node >=22/i.test(warning);
  }
  if (warning && typeof warning === "object") {
    const named = warning as { name?: unknown; message?: unknown };
    if (named.name === AWS_NODE_WARNING) return true;
    if (typeof named.message === "string") {
      return named.message.includes(AWS_NODE_WARNING) || /AWS SDK for JavaScript \(v3\).*node >=22/i.test(named.message);
    }
  }
  return false;
}

let patched = false;

export function ignoreAwsSdkNodeVersionWarning() {
  if (patched) return;
  patched = true;
  const original = process.emitWarning.bind(process) as (...args: unknown[]) => void;
  process.emitWarning = ((warning: unknown, ...args: unknown[]) => {
    if (isAwsSdkNodeVersionWarning(warning, args[0])) return;
    original(warning, ...args);
  }) as typeof process.emitWarning;
}
