import { createServer, type Server } from "node:http";

// A stand-in for the Notification service (interface notification.v1) on the acceptance profile's
// second outside-service port. It records every request and answers per `mode`.
export class NotificationStub {
  private server?: Server;
  readonly requests: { method: string; url: string }[] = [];
  mode: "ok" | "error" = "ok";

  async start(): Promise<void> {
    this.server = createServer((req, res) => {
      req.resume();
      req.on("end", () => {
        this.requests.push({ method: req.method ?? "", url: req.url ?? "" });
        if (this.mode === "error") {
          res.writeHead(500, { "Content-Type": "application/json" }).end("{}");
        } else {
          res.writeHead(202, { "Content-Type": "application/json" }).end("{}");
        }
      });
    });
    await new Promise<void>((ok, bad) => {
      this.server!.once("error", bad);
      this.server!.listen(9183, "127.0.0.1", ok);
    });
  }

  async stop(): Promise<void> {
    await new Promise<void>((ok) => (this.server ? this.server.close(() => ok()) : ok()));
  }

  posts(): number {
    return this.requests.filter((r) => r.method === "POST" && r.url.startsWith("/v1/notifications")).length;
  }
}
