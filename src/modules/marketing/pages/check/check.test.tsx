import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import type { NavigateFunction } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CheckPage from "./check.page";

const LONG = `CHK-${"a".repeat(22)}`;
const SESSION = "097407305295420697737046781705";

const DATA = {
  status: "paid",
  reference: "TF-8120-BU",
  amountKobo: 2_000_000,
  madeAt: "2027-01-01T19:19:04.000Z",
  from: { name: "Amara E.", last4: "5590", bank: "Trafast" },
  to: { name: "Ada O.", last4: "8214", bank: "Access Bank" },
  sessionId: SESSION as string | null,
};
type Answer = Partial<Omit<typeof DATA, "to">> & { to?: unknown };

const ok = (data: unknown) =>
  new Response(JSON.stringify({ success: true, data }), { status: 200 });

/** Answers in turn; the last one again after that. */
function server(...answers: Array<Answer | "fails" | number>) {
  let n = 0;
  const fetch = vi.fn<typeof globalThis.fetch>(async () => {
    const next = answers[Math.min(n++, answers.length - 1)];
    if (next === "fails") throw new TypeError("Failed to fetch");
    if (typeof next === "number") return new Response("{}", { status: next });
    return ok({ ...DATA, ...next });
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

function open(path = "/check") {
  const at = { path: "", go: (() => {}) as NavigateFunction };
  function Address() {
    at.path = useLocation().pathname;
    at.go = useNavigate();
    return null;
  }
  render(
    <MemoryRouter initialEntries={[path]}>
      <Address />
      <Routes>
        <Route path="/check/:code?" element={<CheckPage />} />
      </Routes>
    </MemoryRouter>
  );
  return at;
}

const field = () => screen.getByLabelText("Reference, beside the receipt’s code");
const headline = (name: string) =>
  screen.findByRole("heading", { level: 1, name }, { timeout: 3000 });
const paper = () => document.querySelector<HTMLElement>(".ck-paper")!;

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    }
  );
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  window.scrollTo = vi.fn() as typeof window.scrollTo;
});
afterEach(() => vi.useRealTimers());

describe("typing a reference", () => {
  it("shows the original to compare, and keeps what was typed out of the address", async () => {
    const fetch = server({});
    const address = open();
    await userEvent.type(field(), "8120bu{Enter}");

    expect(screen.getByText("Finding the original")).toBeInTheDocument();
    await headline("Yes, if yours says this.");
    expect(fetch.mock.calls[0][0]).toBe("/api/receipts/TF-8120-BU/check");
    expect(address.path).toBe("/check");

    const original = within(paper());
    for (const text of ["Paid", "₦20,000", ".00", "1 Jan 2027, 8:19 pm", "TF-8120-BU"]) {
      expect(original.getByText(text)).toBeInTheDocument();
    }
    expect(original.getByText("Amara E.")).toHaveTextContent("•••• 5590 · Trafast");
    expect(original.getByText("Ada O.")).toHaveTextContent("•••• 8214 · Access Bank");
    expect(paper()).not.toHaveAttribute("data-in");
  });

  it("says what a reference looks like, without asking the server, and points back at the field", async () => {
    const fetch = server({});
    open();
    await userEvent.type(field(), "8120");
    await userEvent.click(screen.getByRole("button", { name: "Check it" }));

    expect(screen.getByRole("alert")).toHaveTextContent("It has 4 numbers and 2 letters, like TF‑8120‑BU.");
    expect(field()).toHaveFocus();
    expect(field()).toBeInvalid();
    expect(fetch).not.toHaveBeenCalled();

    await userEvent.type(field(), "b");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("says there is no such payment, and keeps what was typed to be looked at again", async () => {
    server({ status: "unknown" });
    open();
    await userEvent.type(field(), "8120bu{Enter}");

    await headline("We have no such payment.");
    expect(field()).toHaveValue("8120-BU");
    expect(screen.getByText(/Paid offline/)).toBeInTheDocument();

    await userEvent.type(field(), "{Backspace}");
    await headline("Is this receipt real?");
  });

  it("never takes having no answer for an answer", async () => {
    server("fails", 429);
    open();
    await userEvent.type(field(), "8120bu{Enter}");
    expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent(
      "We couldn’t reach Trafast, so we couldn’t check. Try again."
    );
    expect(screen.queryByText("We have no such payment.")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Check it" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Too many checks"), {
      timeout: 3000,
    });
  });

  it("follows a pasted link instead of reading numbers out of it", async () => {
    const fetch = server({});
    const address = open();
    await userEvent.click(field());
    await userEvent.paste(`https://trafast.co/check/${LONG}`);

    await headline("Yes, if yours says this.");
    expect(address.path).toBe(`/check/${LONG}`);
    expect(fetch.mock.calls[0][0]).toBe(`/api/receipts/${LONG}/check`);
  });
});

describe("arriving from the code or link", () => {
  it("goes straight to the answer, and Check another leaves it behind", async () => {
    server({});
    const address = open(`/check/${LONG}`);
    expect(screen.getByText("Finding the original")).toBeInTheDocument();
    await headline("Yes, if yours says this.");

    await userEvent.click(screen.getByRole("button", { name: "Check another" }));

    await headline("Is this receipt real?");
    expect(address.path).toBe("/check");
    await waitFor(() => expect(field()).toHaveFocus());
    expect(field()).toHaveValue("");
  });

  it("asks by the link again after it could not", async () => {
    const fetch = server(500, {});
    open(`/check/${LONG}`);
    await screen.findByRole("alert", {}, { timeout: 3000 });

    await userEvent.click(screen.getByRole("button", { name: "Check it" }));

    await headline("Yes, if yours says this.");
    expect(fetch.mock.calls[1][0]).toBe(`/api/receipts/${LONG}/check`);
  });

  it("goes back to asking with the browser’s Back", async () => {
    server({});
    const address = open();
    await act(async () => address.go(`/check/${LONG}`));
    await headline("Yes, if yours says this.");

    await act(async () => address.go(-1));

    await headline("Is this receipt real?");
  });
});

describe("the answers", () => {
  it("a different receipt is one not to trust, with an email that says which", async () => {
    server({});
    open(`/check/${LONG}`);
    await userEvent.click(
      await screen.findByRole("button", { name: "Mine is different" }, { timeout: 3000 })
    );

    await headline("Then don’t trust yours.");
    const mail = screen.getByRole("link", { name: "Email us their copy" }).getAttribute("href")!;
    expect(mail).toContain("mailto:hello@trafast.co?subject=Edited%20receipt%20TF-8120-BU");
    expect(mail).not.toMatch(/Ada|Amara|20,?000/);
  });

  it("gives the session ID to copy, whole", async () => {
    server({});
    const user = userEvent.setup();
    open(`/check/${LONG}`);
    const copy = await screen.findByRole("button", { name: "Copy it" }, { timeout: 3000 });
    expect(copy.parentElement).toHaveTextContent("Give Access Bank the session ID to trace it.");

    await user.click(copy);

    expect(await navigator.clipboard.readText()).toBe(SESSION);
    expect(copy).toHaveTextContent("Copied");
  });

  it("does not speak of a session ID the bank never gave", async () => {
    server({ sessionId: null });
    open(`/check/${LONG}`);
    await headline("Yes, if yours says this.");
    expect(screen.queryByText(/session ID/i)).not.toBeInTheDocument();
  });

  it("money that went back is struck through, and cannot be called different", async () => {
    server({ status: "reversed", to: { name: "Tolu A.", last4: "1063", bank: "UBA" } });
    open(`/check/${LONG}`);

    await headline("No. The money went back.");
    expect(screen.getByText(/^UBA couldn’t deliver it/)).toBeInTheDocument();
    expect(within(paper()).getByText("₦20,000").tagName).toBe("S");
    expect(screen.queryByRole("button", { name: "Mine is different" })).not.toBeInTheDocument();
  });
});

describe("while a payment is pending", () => {
  const tick = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  const look = (state: "hidden" | "visible") => {
    vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
    fireEvent(document, new Event("visibilitychange"));
  };

  beforeEach(() => vi.useFakeTimers());

  it("asks again by itself and changes when it is paid, then stops", async () => {
    const fetch = server({ status: "pending" }, { status: "pending" }, {});
    open(`/check/${LONG}`);
    await tick(600);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Not paid yet.");
    expect(screen.getByText("This page changes by itself when it does")).toBeInTheDocument();

    await tick(5_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    await tick(5_000);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Yes, if yours says this.");

    await tick(600_000);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("asks less and less often, within what one address is allowed", async () => {
    const fetch = server({ status: "pending" });
    open(`/check/${LONG}`);
    await tick(600);
    await tick(60_000);
    const inAMinute = fetch.mock.calls.length;
    expect(inAMinute).toBeGreaterThan(3);
    expect(inAMinute).toBeLessThan(10);
    await tick(59 * 60_000);
    expect(fetch.mock.calls.length).toBeGreaterThan(25);
    expect(fetch.mock.calls.length).toBeLessThan(60);
  });

  it("does not ask while the page is hidden, and does when it is looked at again", async () => {
    const fetch = server({ status: "pending" });
    open(`/check/${LONG}`);
    await tick(600);

    look("hidden");
    await tick(600_000);
    expect(fetch).toHaveBeenCalledTimes(1);

    look("visible");
    await tick(0);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("keeps the last answer when it cannot ask, and says it is trying", async () => {
    server({ status: "pending" }, "fails", {});
    open(`/check/${LONG}`);
    await tick(600);
    await tick(5_000);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Not paid yet.");
    expect(screen.getByText("We can’t reach Trafast just now. We’ll keep trying")).toBeInTheDocument();

    await tick(5_000);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Yes, if yours says this.");
  });
});

describe("the page itself", () => {
  it("is left out of search, and never tells another site its address", () => {
    server({});
    open();
    expect(document.title).toBe("Check a Trafast receipt");
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    expect(document.querySelector('meta[name="referrer"]')).toHaveAttribute("content", "no-referrer");
  });

  it("signs somebody up where they stand", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () =>
      new Response(JSON.stringify({ ok: true, stored: true }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetch);
    open();
    await userEvent.click(screen.getByRole("button", { name: "Get early access" }));
    const phone = screen.getByLabelText("Your phone number");
    expect(phone).toHaveFocus();

    await userEvent.type(phone, "803{Enter}");
    expect(screen.getByText("Enter your phone number, like 803 000 0000")).toBeInTheDocument();

    await userEvent.type(phone, "0000000{Enter}");
    expect(await screen.findByText("You’re on the list. We’ll text you when it’s live.")).toBeInTheDocument();
    expect(fetch.mock.calls[0][0]).toBe("/api/waitlist");
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toMatchObject({ from: "check" });
  });
});
