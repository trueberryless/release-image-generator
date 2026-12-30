import type { APIRoute } from "astro";

import { generateImage, getContentType } from "../../lib/image";
import { parseImageOptions } from "../../lib/options";

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
  const result = parseImageOptions(url.searchParams);

  if ("error" in result) {
    return new Response(result.error, { status: 400 });
  }

  const { options } = result;

  try {
    return new Response(new Uint8Array(generateImage(options)), {
      headers: {
        ...getCacheHeaders(options.seed),
        "Content-Type": getContentType(options.imageFormat),
      },
    });
  } catch (error) {
    console.error("Image generation error:", error);

    return new Response("Error generating image", { status: 500 });
  }
};

function getCacheHeaders(seed: number | undefined): Record<string, string> {
  if (seed === undefined) return { "Cache-Control": "public, max-age=0" };

  return {
    "Cache-Control": "public, max-age=86400, immutable",
    // Netlify drops its copy on every deploy, so it can outlive the browser's.
    "Netlify-CDN-Cache-Control": "public, durable, max-age=31536000, immutable",
  };
}
