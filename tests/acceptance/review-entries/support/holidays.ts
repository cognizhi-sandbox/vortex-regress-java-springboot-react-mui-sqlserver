import { createServer, type Server } from "node:http";

// A stand-in for the Holidays service (interface holidays.v3) on the acceptance profile's port for
// the first outside service. It records every request path and answers per `mode`.
export class HolidaysStub {
  private server?: Server;
  readonly paths: string[] = [];
  mode: "ok" | "error" | "slow" = "ok";
  /** the one holiday returned (its year is the year asked for) */
  holidayDate = "2000-01-01";

  async start(): Promise<void> {
    this.server = createServer((req, res) => {
      this.paths.push(req.url ?? "");
      const answer = () => {
        if (this.mode === "error") {
          res.writeHead(500, { "Content-Type": "application/json" }).end("{}");
          return;
        }
        const [, mm, dd] = this.holidayDate.split("-");
        const m = /PublicHolidays\/(\d{4})\/([A-Za-z]{2})/.exec(req.url ?? "");
        const year = m?.[1] ?? this.holidayDate.slice(0, 4);
        res.writeHead(200, { "Content-Type": "application/json" }).end(
          JSON.stringify([
            {
              date: `${year}-${mm}-${dd}`,
              localName: "Test holiday",
              name: "Test holiday",
              countryCode: m?.[2] ?? "GB",
              fixed: false,
              global: true,
              counties: null,
              launchYear: null,
              types: ["Public"],
            },
          ]),
        );
      };
      if (this.mode === "slow") setTimeout(answer, 15_000);
      else answer();
    });
    await new Promise<void>((ok, bad) => {
      this.server!.once("error", bad);
      this.server!.listen(9182, "127.0.0.1", ok);
    });
  }

  async stop(): Promise<void> {
    await new Promise<void>((ok) => (this.server ? this.server.close(() => ok()) : ok()));
  }
}
