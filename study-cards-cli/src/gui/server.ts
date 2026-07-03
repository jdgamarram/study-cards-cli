import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer, type ServerResponse } from "node:http";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type Card, ParseError } from "../core/types.js";
import { markdownToCards } from "../parser/markdown.js";
import {
  handleCreateCard,
  handleDeleteCard,
  handleGetCards,
  handleUpdateCard,
} from "./api/cards.js";
import {
  handleGetSummary,
  handleStartSession,
  handleSubmitAnswer,
} from "./api/session.js";

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const STATIC_DIR = fileURLToPath(new URL("../../gui/dist", import.meta.url));

export interface ServerInstance {
  port: number;
  url: string;
  close: () => void;
}

function readBody(req: import("node:http").IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk: string) => (body += chunk));
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function serveStatic(urlPath: string, res: ServerResponse) {
  const filePath = urlPath === "/" ? join(STATIC_DIR, "index.html") : join(STATIC_DIR, urlPath);

  if (!existsSync(filePath)) {
    sendJson(res, 404, { error: "archivo no encontrado", code: "NOT_FOUND" });
    return;
  }

  const ext = extname(filePath);
  const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
  const content = readFileSync(filePath);
  res.writeHead(200, { "Content-Type": contentType });
  res.end(content);
}

function openBrowser(url: string) {
  const platform = process.platform;
  try {
    if (platform === "win32") {
      execSync(`start "" "${url}"`, { stdio: "ignore" });
    } else if (platform === "darwin") {
      execSync(`open "${url}"`, { stdio: "ignore" });
    } else {
      execSync(`xdg-open "${url}"`, { stdio: "ignore" });
    }
  } catch {
    console.log(`Abre tu navegador en: ${url}`);
  }
}

export function startServer(params: { filePath: string; openBrowser?: boolean }): Promise<ServerInstance> {
  return new Promise((resolve) => {
    let currentCards: Card[] = [];
    const filePath = params.filePath;

    function loadCards() {
      if (!existsSync(filePath)) {
        currentCards = [];
        return;
      }
      const content = readFileSync(filePath, "utf-8");
      try {
        currentCards = markdownToCards(content);
      } catch (e) {
        if (e instanceof ParseError) {
          currentCards = [];
          return;
        }
        throw e;
      }
    }

    loadCards();

    const server = createServer(async (req, res) => {
      const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
      const { pathname } = url;

      res.setHeader("Access-Control-Allow-Origin", "*");

      if (req.method === "OPTIONS") {
        res.writeHead(204, {
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        });
        res.end();
        return;
      }

      if (pathname.startsWith("/api/")) {
        if (pathname === "/api/cards") {
          if (req.method === "GET") {
            loadCards();
            sendJson(res, 200, handleGetCards(filePath));
            return;
          }
          if (req.method === "POST") {
            try {
              const body = JSON.parse(await readBody(req)) as { question: string; answer: string };
              const card = handleCreateCard(filePath, body.question, body.answer);
              loadCards();
              sendJson(res, 201, card);
            } catch {
              sendJson(res, 400, { error: "JSON inválido", code: "INVALID_INPUT" });
            }
            return;
          }
        }

        if (pathname.startsWith("/api/cards/") && (req.method === "PUT" || req.method === "DELETE")) {
          const cardId = pathname.replace("/api/cards/", "");
          try {
            if (req.method === "PUT") {
              const body = JSON.parse(await readBody(req)) as { question: string; answer: string };
              const card = handleUpdateCard(filePath, cardId, body.question, body.answer);
              if (!card) {
                sendJson(res, 404, { error: "carta no encontrada", code: "NOT_FOUND" });
                return;
              }
              loadCards();
              sendJson(res, 200, card);
            } else {
              const deleted = handleDeleteCard(filePath, cardId);
              if (!deleted) {
                sendJson(res, 404, { error: "carta no encontrada", code: "NOT_FOUND" });
                return;
              }
              loadCards();
              sendJson(res, 200, { deleted: true });
            }
          } catch {
            sendJson(res, 400, { error: "JSON inválido", code: "INVALID_INPUT" });
          }
          return;
        }

        if (pathname === "/api/session/start" && req.method === "POST") {
          const result = handleStartSession(currentCards);
          sendJson(res, 200, result);
          return;
        }

        if (pathname === "/api/session/answer" && req.method === "POST") {
          try {
            const body = JSON.parse(await readBody(req)) as { sessionId: string; cardId: string; answer: string };
            const result = handleSubmitAnswer(body.sessionId, body.cardId, body.answer);
            sendJson(res, "error" in result ? 404 : 200, result);
          } catch {
            sendJson(res, 400, { error: "JSON inválido", code: "INVALID_INPUT" });
          }
          return;
        }

        if (pathname === "/api/session/summary" && req.method === "GET") {
          const sessionId = url.searchParams.get("sessionId");
          if (!sessionId) {
            sendJson(res, 400, { error: "sessionId requerido", code: "INVALID_INPUT" });
            return;
          }
          const result = handleGetSummary(sessionId);
          sendJson(res, "error" in result ? 404 : 200, result);
          return;
        }

        sendJson(res, 404, { error: "endpoint no encontrado", code: "NOT_FOUND" });
        return;
      }

      serveStatic(pathname, res);
    });

    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      const url = `http://127.0.0.1:${port}`;

      console.log(`Servidor GUI iniciado en ${url}`);

      if (params.openBrowser !== false) {
        openBrowser(url);
      }

      resolve({
        port,
        url,
        close: () => server.close(),
      });
    });
  });
}
