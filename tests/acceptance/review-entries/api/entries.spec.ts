import { expect, test } from "@playwright/test";
import { auth, createEntry, daysAgo, entryDate, listEntries } from "../support/api";
import { Idp, unique, type Who } from "../support/idp";

const idp = new Idp();
test.beforeAll(() => idp.start());
test.afterAll(() => idp.stop());

const reader = (): Who => ({ sub: unique("rd"), name: unique("Reader"), role: "Reader" });

// case: CGNZ101-C-0007@v1
test("[CGNZ101-C-0007] only the user's own entries are listed, newest date first", async ({
  request,
}) => {
  const a = reader();
  const b = reader();
  const dates = [daysAgo(30), daysAgo(10), daysAgo(20)];
  for (const d of dates) await createEntry(request, idp, a, d, 1);
  const otherDate = daysAgo(15);
  await createEntry(request, idp, b, otherDate, 5);
  const rows = await listEntries(request, idp, a, "own");
  expect(rows.map(entryDate)).toEqual([daysAgo(10), daysAgo(20), daysAgo(30)]);
  expect(rows.map(entryDate)).not.toContain(otherDate);
});

// case: CGNZ101-C-0021@v1
test("[CGNZ101-C-0021] the API answers 403 when a Reader asks for everyone's entries", async ({
  request,
}) => {
  const res = await request.get("/api/entries?scope=all&page=0&size=20", {
    headers: auth(idp, reader()),
  });
  expect(res.status()).toBe(403);
});
