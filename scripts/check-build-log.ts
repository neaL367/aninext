import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * `next build` can exit 0 while printing prerender-validation errors to stderr
 * (Cache Components fallback shells are allowed to fail validation). CI must
 * not treat those as a green build, so this gate reads the captured output.
 *
 * Usage: bun scripts/check-build-log.ts <path-to-build.log>
 */
const path = resolve(process.argv[2] ?? "build.log");

if (!existsSync(path)) {
  console.error(`Build log missing: ${path}`);
  process.exit(1);
}

const log = readFileSync(path, "utf8");

// Signatures of disallowed dynamic access, failed compilation, and generic
// build errors. None of these are expected on a clean build of this app.
const signatures = [
  {
    label: "client URL hook outside Suspense",
    pattern: /CLIENT_HOOK_DYNAMIC|blocking-prerender-client-hook/,
  },
  { label: "Next.js error digest", pattern: /digest:\s*'/ },
  { label: "build error", pattern: /^\s*Error:/m },
  { label: "failed compilation", pattern: /Failed to compile/ },
];

const findings: string[] = [];
for (const { label, pattern } of signatures) {
  if (pattern.test(log)) findings.push(label);
}

if (findings.length > 0) {
  console.error(`Build log contains ${findings.join(", ")}:\n`);
  const lines = log.split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    if (signatures.some(({ pattern }) => pattern.test(line))) {
      console.error(`  ${index + 1}: ${line.trim()}`);
    }
  }
  console.error(`\nSee ${path} for the full output.`);
  process.exit(1);
}

console.log("Build log clean: no prerender or compilation errors.");
