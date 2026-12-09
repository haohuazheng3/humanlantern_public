import type { MetadataRoute } from "next";
import { isIndexable } from "@/lib/env";
import { PRIVATE_PATHS, SITE } from "@/lib/site";

/*
 * Every AI and search crawler is welcome on every public page (AEO base v3): each one is named
 * explicitly, and only the admin, sign-in and API paths are closed.
 */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Googlebot",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "CCBot",
  "Amazonbot",
  "Meta-ExternalAgent",
  "DuckAssistBot",
  "YouBot",
  "cohere-ai",
] as const;

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) {
    // Pre-launch and non-production deployments: keep everything out of the index.
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const disallow = [...PRIVATE_PATHS];
  return {
    rules: [...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow })), { userAgent: "*", allow: "/", disallow }],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
