import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import DepositProtectionPage, { NDIC_COVER_CONFIRMED } from "./deposit-protection.page";

const renderPage = (ndicConfirmed?: boolean) =>
  render(
    <MemoryRouter>
      <DepositProtectionPage ndicConfirmed={ndicConfirmed} />
    </MemoryRouter>,
  );

describe("deposit protection", () => {
  it("keeps the NDIC switch off until the partner bank confirms it in writing", () => {
    expect(NDIC_COVER_CONFIRMED).toBe(false);
  });

  it("says where the money sits and claims no insurance while the switch is off", () => {
    renderPage();
    expect(screen.getByText(/held at our partner bank/)).toBeInTheDocument();
    expect(screen.queryByText(/NDIC/)).not.toBeInTheDocument();
    expect(screen.queryByText(/is insured/)).not.toBeInTheDocument();
  });

  it("shows the NDIC line only when the switch is on", () => {
    renderPage(true);
    expect(screen.getByText(/Nigeria Deposit Insurance Corporation \(NDIC\)/)).toBeInTheDocument();
  });
});
