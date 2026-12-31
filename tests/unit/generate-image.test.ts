import { describe, expect, test } from "vitest";

import { GET } from "../../src/pages/api/generateImage";

async function request(query: string) {
  const url = new URL(`http://localhost/api/generateImage?${query}`);

  return GET({ url } as Parameters<typeof GET>[0]);
}

describe("GET /api/generateImage", () => {
  test("lets the CDN keep images that have a seed", async () => {
    const response = await request("width=100&height=100&seed=1");

    expect(response.headers.get("Netlify-CDN-Cache-Control")).toBe(
      "public, durable, max-age=31536000, immutable"
    );
  });

  test("does not let the CDN keep random images", async () => {
    const response = await request("width=100&height=100");

    expect(response.headers.get("Netlify-CDN-Cache-Control")).toBeNull();
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=0");
  });
});
