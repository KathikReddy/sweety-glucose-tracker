import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ReportSelector from "../components/reports/ReportSelector";
import {
  todayDate,
  slotLabel,
  initials,
} from "../utils/format";

describe("Report selector", () => {
  it("26 - Renders all three report periods", () => {
    render(
      <ReportSelector
        value="daily"
        onChange={vi.fn()}
      />
    );

    expect(
      screen.getAllByRole("button")
    ).toHaveLength(3);

    expect(
      screen.getByRole("button", { name: /daily/i })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("27 - Selects the month-to-date report", () => {
    const onChange = vi.fn();

    render(
      <ReportSelector
        value="daily"
        onChange={onChange}
      />
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /month to date/i,
      })
    );

    expect(onChange).toHaveBeenCalledWith(
      "month-to-date"
    );
  });

  it("28 - Selects the previous-month report", () => {
    const onChange = vi.fn();

    render(
      <ReportSelector
        value="daily"
        onChange={onChange}
      />
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /previous month/i,
      })
    );

    expect(onChange).toHaveBeenCalledWith("monthly");
  });
});

describe("Formatting utilities", () => {
  it("29 - Returns readable time slot labels", () => {
    expect(slotLabel("morning")).toBe(
      "Morning (fasting)"
    );

    expect(slotLabel("after_breakfast")).toBe(
      "After breakfast"
    );

    expect(slotLabel("after_lunch")).toBe(
      "After lunch"
    );

    expect(slotLabel("after_dinner")).toBe(
      "After dinner"
    );
  });

  it("30 - Formats dates and user initials", () => {
    expect(todayDate()).toMatch(
      /^\d{4}-\d{2}-\d{2}$/
    );

    expect(initials("Test Patient")).toBe("TP");
    expect(initials("Sweety")).toBe("S");
  });
});