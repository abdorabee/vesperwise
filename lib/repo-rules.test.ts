import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import * as authRoutes from "./auth-routes";

/**
 * Project rules that used to be sentences in CLAUDE.md. Import rules live in eslint.config.mjs.
 * When a check here fails, fix the code; change the rule only on purpose.
 */

const SOURCE_DIRS = ["app", "components", "hooks", "lib"];
const CODE_FILE = /\.(ts|tsx)$/;
const TEST_FILE = /\.test\.tsx?$/;

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).replaceAll("\\", "/"));
}

const files = SOURCE_DIRS.flatMap(listFiles)
  .filter((path) => (CODE_FILE.test(path) || path.endsWith(".css")) && !TEST_FILE.test(path))
  .map((path) => ({ path, text: readFileSync(path, "utf8") }));
const code = files.filter(({ path }) => CODE_FILE.test(path));

function offenders(candidates: typeof files, breaksRule: (text: string) => boolean): string[] {
  return candidates.filter(({ text }) => breaksRule(text)).map(({ path }) => path);
}

describe("repo rules", () => {
  it("finds the source tree", () => {
    expect(code.length).toBeGreaterThan(100);
  });

  it("uses the current brand lime, never the retired one", () => {
    expect(offenders(files, (text) => /#d4ff3d/i.test(text))).toEqual([]);
    expect(readFileSync("app/globals.css", "utf8")).toMatch(/--iq-accent:\s*#dfff00/i);
    expect(readFileSync("app/theme-overrides.css", "utf8")).toMatch(/--brand-hover:\s*#e8ff40/i);
  });

  it("keeps the service-role Supabase client out of client components", () => {
    const isLeaky = (text: string) => /^["']use client["']/m.test(text) && /["'][^"']*lib\/supabase["']/.test(text);
    expect(offenders(code, isLeaky)).toEqual([]);
  });

  it("handles a failed user provisioning at every call site", () => {
    const ignoresFailure = (text: string) => {
      const calls = [...text.matchAll(/(?:const (\w+) = )?await ensureUserRecord\(/g)];
      return calls.some(([, name]) => !name || !text.includes(`!${name}.ok`));
    };
    expect(offenders(code, ignoresFailure)).toEqual([]);
  });

  it("does not use Clerk redirect props that Clerk 7 silently ignores", () => {
    expect(offenders(code, (text) => /\bafterSign(In|Up)Url\s*[:=]/.test(text))).toEqual([]);
  });

  it("only sends Clerk to auth pages that exist", () => {
    const groups = ["app/(auth)", "app/(dashboard)"];
    for (const path of Object.values(authRoutes).filter((value) => typeof value === "string")) {
      expect(groups.some((group) => existsSync(`${group}${path}/page.tsx`)), path).toBe(true);
    }
  });
});
