import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type ServerInstance, startServer } from "../../src/gui/server.js";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const fixturesDir = resolve(__dirname, "../../test-fixtures");

describe("GUI Server", () => {
  let server: ServerInstance;
  let baseUrl: string;

  beforeAll(async () => {
    server = await startServer({
      filePath: resolve(fixturesDir, "sample-questions.md"),
      openBrowser: false,
    });
    baseUrl = server.url;
  });

  afterAll(() => {
    server.close();
  });

  it("serves the SPA HTML at GET /", async () => {
    const res = await fetch(baseUrl);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Study Cards");
  });

  it("returns 404 for unknown static files", async () => {
    const res = await fetch(`${baseUrl}/nonexistent.js`);
    expect(res.status).toBe(404);
    const data = await res.json() as { error: string };
    expect(data.error).toBeDefined();
  });

  it("returns 404 for unknown API routes", async () => {
    const res = await fetch(`${baseUrl}/api/unknown`);
    expect(res.status).toBe(404);
    const data = await res.json() as { error: string };
    expect(data.error).toBe("endpoint no encontrado");
  });
});
