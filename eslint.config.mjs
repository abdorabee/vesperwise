import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The stack is decided: Clerk for auth, OpenRouter (through @ai-sdk/openai) for AI, Supabase for cache and queues.
    files: ["app/**", "components/**", "hooks/**", "lib/**", "proxy.ts"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          {
            regex: "^(next-auth|better-auth|@auth/|@supabase/(ssr|auth-))",
            message: "Identity is Clerk. Supabase is Postgres and RLS only.",
          },
          {
            regex: "^(openai(/|$)|@anthropic-ai/|@google/gen|@ai-sdk/(anthropic|google))",
            message: "AI calls go through OpenRouter. See lib/reasoning.ts and app/api/chat/route.ts.",
          },
          {
            regex: "^(redis$|ioredis|@upstash/)",
            message: "Cache and queues are Supabase-backed. See lib/cache.ts.",
          },
        ],
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local Claude worktrees are separate checkouts with their own generated output.
    ".claude/**",
  ]),
]);

export default eslintConfig;
