import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import CheckPage from "./check.page";
import { formatNaira } from "./receipt-check.api";

const VALID = {
  status: "valid",
  amountKobo: 500050,
  settledAt: "2026-12-17T13:05:00.000Z",
  payer: "Ada O.",
  receiver: "Musa B.",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

/** What the backend's ResponseTransformInterceptor sends: { success: true, data }. */
const answer = (data: unknown) => json({ success: true, data });

function stubFetch(...answers: Array<() => Promise<Response>>) {
  const fetch = vi.fn<typeof globalThis.fetch>();
  for (const answer of answers) fetch.mockImplementationOnce(answer);
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/check" element={<CheckPage />} />
        <Route path="/check/:code" element={<CheckPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

const urlOf = (fetch: ReturnType<typeof stubFetch>, call = 0) => String(fetch.mock.calls[call][0]);

describe("the receipt check page", () => {
  it("the check page shows a valid receipt and an unknown one", async () => {
    const fetch = stubFetch(
      async () => answer(VALID),
      async () => answer({ status: "unknown" }),
    );
    renderAt("/check/rcpt_8Fq2");

    expect(await screen.findByText("This receipt is real.")).toBeInTheDocument();
    expect(screen.getByText("₦5,000.50")).toBeInTheDocument();
    expect(screen.getByText("17 December 2026, 14:05")).toBeInTheDocument();
    expect(screen.getByText("Ada O.")).toBeInTheDocument();
    expect(screen.getByText("Musa B.")).toBeInTheDocument();

    const box = screen.getByLabelText("Check code or Reference");
    await userEvent.clear(box);
    await userEvent.type(box, "made-up-code");
    await userEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(await screen.findByText("We don’t know this receipt.")).toBeInTheDocument();
    expect(screen.getByText(/Only receipts for in-person payments can be checked here\. If it does, don’t accept/)).toBeInTheDocument();
    expect(screen.queryByText("This receipt is real.")).not.toBeInTheDocument();
    expect(urlOf(fetch, 1)).toMatch(/\/api\/receipts\/made-up-code\/check$/);
  });

  it("says which receipts carry a code, and which code on the slip to type", () => {
    renderAt("/check");
    expect(
      screen.getByText(
        "Receipts for in-person payments carry a QR code beside “Scan to check this receipt is real”. Scan it, or type the Check code printed there (or the Reference, if there is no Check code).",
      ),
    ).toBeInTheDocument();
  });

  it("reads the receipt code from the path segment the QR code holds", async () => {
    const fetch = stubFetch(async () => answer(VALID));
    renderAt("/check/Ab_9-xY");

    await screen.findByText("This receipt is real.");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(urlOf(fetch)).toMatch(/\/api\/receipts\/Ab_9-xY\/check$/);
    expect(screen.getByLabelText("Check code or Reference")).toHaveValue("Ab_9-xY");
  });

  it("a network error says it could not check, never that the receipt is unknown", async () => {
    stubFetch(
      () => Promise.reject(new TypeError("Failed to fetch")),
      async () => answer(VALID),
    );
    renderAt("/check/rcpt_8Fq2");

    expect(await screen.findByText("We couldn’t check it just now.")).toBeInTheDocument();
    expect(screen.getByText(/couldn’t reach Trafast/)).toBeInTheDocument();
    expect(screen.queryByText("We don’t know this receipt.")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("This receipt is real.")).toBeInTheDocument();
  });

  it("an answer it cannot read, or a server error, is an error and not unknown", async () => {
    stubFetch(async () => new Response("<!doctype html>", { status: 200 }));
    renderAt("/check/rcpt_8Fq2");
    expect(await screen.findByText(/isn’t answering properly/)).toBeInTheDocument();
    expect(screen.queryByText("We don’t know this receipt.")).not.toBeInTheDocument();
  });

  it("an answer outside the backend's envelope is not taken as valid", async () => {
    stubFetch(async () => json(VALID));
    renderAt("/check/rcpt_8Fq2");
    expect(await screen.findByText(/isn’t answering properly/)).toBeInTheDocument();
    expect(screen.queryByText("This receipt is real.")).not.toBeInTheDocument();
  });

  it("an envelope that is not a success is not taken as an answer", async () => {
    stubFetch(async () => json({ success: false, data: VALID }));
    renderAt("/check/rcpt_8Fq2");
    expect(await screen.findByText(/isn’t answering properly/)).toBeInTheDocument();
    expect(screen.queryByText("This receipt is real.")).not.toBeInTheDocument();
  });

  it("too many checks says to wait", async () => {
    stubFetch(async () => json({ message: "Too Many Requests" }, 429));
    renderAt("/check/rcpt_8Fq2");
    expect(await screen.findByText(/Too many checks/)).toBeInTheDocument();
  });

  it("takes the whole link pasted in, and checks the code from it", async () => {
    const fetch = stubFetch(async () => answer(VALID));
    renderAt("/check");

    await userEvent.type(screen.getByLabelText("Check code or Reference"), "https://trafast.co/check/rcpt_8Fq2");
    await userEvent.click(screen.getByRole("button", { name: "Check" }));

    await screen.findByText("This receipt is real.");
    expect(urlOf(fetch)).toMatch(/\/api\/receipts\/rcpt_8Fq2\/check$/);
  });

  it("does not ask the server about something that cannot be a receipt code", async () => {
    const fetch = stubFetch();
    renderAt("/check/not%20a%20code");
    expect(await screen.findByText("That isn’t a receipt code.")).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows exact naira, with kobo only when there are some", () => {
    expect(formatNaira(500000)).toBe("₦5,000");
    expect(formatNaira(500050)).toBe("₦5,000.50");
    expect(formatNaira(5)).toBe("₦0.05");
  });
});
