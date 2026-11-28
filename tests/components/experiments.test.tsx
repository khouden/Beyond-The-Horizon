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

describe("Interactive Experiments Component Tests", () => {
  it("renders Earth Scale lab, switches presets, and resets", async () => {
    const user = userEvent.setup();
    renderWithProviders(<EarthScaleLab />);
    expect(
      screen.getByText(/How can something curved appear perfectly flat\?/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Human\s*5 m$/i }));
    expect(screen.getAllByText(/5\.0 m/i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("tab", { name: /Guided Mode/i }));
    expect(screen.getByText(/Step 1 \/ 4/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reset/i }));
    expect(screen.getAllByText(/24,500 km/i).length).toBeGreaterThan(0);
  });

  it("renders Horizon lab and switches flat comparison", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HorizonLab />);
    expect(
      screen.getByText(/Why does the bottom of a distant ship disappear first\?/i)
    ).toBeInTheDocument();

    const compareSwitch = screen.getByRole("switch", {
      name: /Compare ideal flat surface/i,
    });
    await user.click(compareSwitch);
    expect(screen.getByText(/0\.00 m \(Flat\)/i)).toBeInTheDocument();
  });

  it("renders Eratosthenes lab and handles custom zero-difference input gracefully", async () => {
    const user = userEvent.setup();
    renderWithProviders(<EratosthenesLab />);
    await user.click(screen.getByRole("tab", { name: /Your Data/i }));

    const shadow1Input = screen.getByLabelText(/Shadow 1/i);
    const shadow2Input = screen.getByLabelText(/Shadow 2/i);
    fireEvent.change(shadow1Input, { target: { value: "0" } });
    fireEvent.change(shadow2Input, { target: { value: "0" } });

    expect(screen.getByText(/Need Δθ > 0°/i)).toBeInTheDocument();
  });

  it("renders Stars and Latitude lab and updates pole altitude on preset click", async () => {
    const user = userEvent.setup();
    renderWithProviders(<StarsAndLatitudeLab />);
    await user.click(
      screen.getByRole("button", { name: /^North Pole \(\+90°\)$/i })
    );
    expect(screen.getAllByText(/90\.0°/i).length).toBeGreaterThan(0);
  });
});
