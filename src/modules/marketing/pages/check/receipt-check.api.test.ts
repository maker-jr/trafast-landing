import { describe, expect, it, vi } from "vitest";
import { accountLine, amountParts, saysOf, sessionLines, whenMade } from "./check-words";
import { checkPayment, codeInPaste, tidyReference, type CheckedPayment } from "./receipt-check.api";

const DATA = {
  status: "paid",
  reference: "TF-8120-BU",
  amountKobo: 2_000_000,
  madeAt: "2027-01-01T19:19:04.000Z",
  from: { name: "Amara E.", last4: "5590", bank: "Trafast" },
  to: { name: "Ada O.", last4: "8214", bank: "Access Bank" },
  sessionId: "097407305295420697737046781705",
};

const answer = (body: unknown, status = 200) => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () =>
    typeof body === "string"
      ? new Response(body, { status })
      : new Response(JSON.stringify(body), { status })
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

describe("checkPayment", () => {
  it("asks the public check, with nothing that says who is asking", async () => {
    const fetch = answer({ success: true, data: DATA });

    const outcome = await checkPayment("TF-8120-BU");

    expect(outcome).toMatchObject({ kind: "paid", reference: "TF-8120-BU", to: DATA.to });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("/api/receipts/TF-8120-BU/check");
    expect(init).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
  });

  it("keeps a code inside its own part of the address", async () => {
    const fetch = answer({ success: true, data: { status: "unknown" } });
    await checkPayment("../auth?x");
    expect(fetch.mock.calls[0][0]).toBe("/api/receipts/..%2Fauth%3Fx/check");
  });

  it("knows an unknown payment from having no answer", async () => {
    answer({ success: true, data: { ...DATA, status: "unknown", from: null, to: null } });
    expect(await checkPayment("x")).toEqual({ kind: "unknown" });

    answer({ message: "Too many" }, 429);
    expect(await checkPayment("x")).toEqual({ kind: "error", reason: "busy" });

    answer({}, 500);
    expect(await checkPayment("x")).toEqual({ kind: "error", reason: "server" });

    // The site's own page, when nothing forwards /api.
    answer("<!doctype html>");
    expect(await checkPayment("x")).toEqual({ kind: "error", reason: "server" });
  });

  it.each([
    { ...DATA, amountKobo: "2000000" },
    { ...DATA, madeAt: "yesterday" },
    { ...DATA, to: null },
    { ...DATA, status: "valid" },
  ])("shows nothing of an answer it cannot read", async (data) => {
    answer({ success: true, data });
    expect(await checkPayment("x")).toEqual({ kind: "error", reason: "server" });
  });

  it("says there is no internet only when there is none", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const onLine = vi.spyOn(navigator, "onLine", "get");

    onLine.mockReturnValue(true);
    expect(await checkPayment("x")).toEqual({ kind: "error", reason: "unreachable" });
    onLine.mockReturnValue(false);
    expect(await checkPayment("x")).toEqual({ kind: "error", reason: "offline" });
  });
});

describe("what is typed", () => {
  it.each([
    ["8120bu", "8120-BU"],
    ["TF-8120-BU", "8120-BU"],
    ["tf 8I2O bu", "8120-BU"],
    ["8120", "8120"],
    ["8120-", "8120"],
    ["81", "81"],
    ["8120-BUXX", "8120-BU"],
    ["", ""],
  ])("%s is tidied to %s", (typed, tidy) => expect(tidyReference(typed)).toBe(tidy));

  it("finds the code in a pasted link, and leaves a reference to be typed", () => {
    const long = `CHK-${"aB_-".repeat(5)}xy`;
    expect(codeInPaste(`https://trafast.co/check/${long}?x=1`)).toBe(long);
    expect(codeInPaste(`Receipt: trafast.co/check/${long} thanks`)).toBe(long);
    expect(codeInPaste(` ${long}\n`)).toBe(long);
    expect(codeInPaste("TF-8120-BU")).toBeNull();
    expect(codeInPaste("8120BU")).toBeNull();
  });
});

describe("the words", () => {
  const payment = (over: Partial<CheckedPayment>): CheckedPayment => ({
    kind: "paid",
    reference: DATA.reference,
    amountKobo: DATA.amountKobo,
    madeAt: DATA.madeAt,
    from: DATA.from,
    to: DATA.to,
    sessionId: null,
    ...over,
  });

  it("shows Nigerian time and exact kobo", () => {
    expect(whenMade(DATA.madeAt)).toBe("1 Jan 2027, 8:19 pm");
    expect(whenMade("2026-12-31T23:05:00Z")).toBe("1 Jan 2027, 12:05 am");
    expect(whenMade("2026-09-08T11:00:00Z")).toBe("8 Sep 2026, 12:00 pm");
    expect(amountParts(2_000_000)).toEqual(["₦20,000", ".00"]);
    expect(amountParts(123_405)).toEqual(["₦1,234", ".05"]);
  });

  it("leaves out the parts of an account it was not given", () => {
    expect(accountLine(DATA.to)).toBe("•••• 8214 · Access Bank");
    expect(accountLine({ name: "Ada O.", last4: null, bank: "Trafast" })).toBe("Trafast");
    expect(accountLine({ name: "MTN Airtime", last4: null, bank: null })).toBe("");
  });

  it("sets a session ID in fives over two lines", () => {
    expect(sessionLines(DATA.sessionId)).toBe("09740 73052 95420\n69773 70467 81705");
  });

  it("names who has not delivered it", () => {
    const pending = (to: CheckedPayment["to"]) => saysOf(payment({ kind: "pending", to })).p;
    expect(pending(DATA.to)).toMatch(/^Access Bank hasn’t/);
    expect(pending({ name: "MTN Airtime", last4: null, bank: null })).toMatch(/^MTN Airtime hasn’t/);
    expect(pending({ name: "Ada O.", last4: "8214", bank: null })).toMatch(/^The bank hasn’t/);
  });

  it("does not ask to compare a bank when there is none", () => {
    expect(saysOf(payment({})).p).toContain("the bank");
    const bill = payment({ to: { name: "MTN Airtime", last4: null, bank: null } });
    expect(saysOf(bill).p).not.toContain("the bank");
  });
});
