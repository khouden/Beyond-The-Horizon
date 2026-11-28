import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TooltipProvider } from "@/components/ui/tooltip";
import { EarthScaleLab } from "@/features/earth-scale/earth-scale-lab";
import { HorizonLab } from "@/features/horizon/horizon-lab";
import { EratosthenesLab } from "@/features/eratosthenes/eratosthenes-lab";
import { StarsAndLatitudeLab } from "@/features/stars-and-latitude/stars-and-latitude-lab";

function renderWithProviders(ui: React.ReactElement) {
  return render(<TooltipProvider>{ui}</TooltipProvider>);
}

describe("Interactive Playgrounds Component Tests", () => {
  it("renders Earth is HUGE! playground in human size, zooms out to Planet, triggers discovery, and resets", async () => {
    const user = userEvent.setup();
    renderWithProviders(<EarthScaleLab />);
    expect(screen.getByText(/Why does Earth look flat\?/i)).toBeInTheDocument();
    expect(screen.getAllByText(/5\.0 m/i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: /^Planet$/i }));
    expect(screen.getAllByText(/24,500 km/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Looks flat, doesn't it\?/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset/i }));
    expect(screen.getAllByText(/5\.0 m/i).length).toBeGreaterThan(0);
  });

  it("renders Horizon playground and switches flat comparison inside More options", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HorizonLab />);
    expect(
      screen.getByText(/Why does the bottom disappear first\?/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /More options/i }));
    const compareSwitch = screen.getByRole("switch", {
      name: /Compare ideal flat surface/i,
    });
    await user.click(compareSwitch);
    expect(screen.getByText(/Flat comparison: 100% visible/i)).toBeInTheDocument();
  });

  it("renders Eratosthenes playground and handles custom zero-difference input", async () => {
    const user = userEvent.setup();
    renderWithProviders(<EratosthenesLab />);

    await user.click(screen.getByRole("button", { name: /More options/i }));
    await user.click(screen.getByRole("tab", { name: /Your Data/i }));

    const shadow1Input = screen.getByLabelText(/Shadow 1/i);
    const shadow2Input = screen.getByLabelText(/Shadow 2/i);
    fireEvent.change(shadow1Input, { target: { value: "0" } });
    fireEvent.change(shadow2Input, { target: { value: "0" } });

    expect(screen.getAllByText(/Need Δθ > 0°/i).length).toBeGreaterThan(0);
  });

  it("renders Stars playground and triggers discovery in the Southern Hemisphere", async () => {
    const user = userEvent.setup();
    renderWithProviders(<StarsAndLatitudeLab />);
    await user.click(
      screen.getByRole("button", { name: /Sydney \(−33\.9°\)/i })
    );
    expect(
      screen.getByText(/New skies appear as you travel!/i)
    ).toBeInTheDocument();
  });
});
