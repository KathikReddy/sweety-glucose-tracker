import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ReadingModal from "../components/readings/ReadingModal";
import { todayDate } from "../utils/format";

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  put: vi.fn(),
}));

vi.mock("../services/api", () => ({
  default: {
    post: mocks.post,
    put: mocks.put,
  },
  getErrorMessage: (error) => error.message,
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function renderModal(props = {}) {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  render(
    <ReadingModal
      initialDate={todayDate()}
      onClose={onClose}
      onSuccess={onSuccess}
      {...props}
    />
  );

  return { onClose, onSuccess };
}

function setValue(value) {
  fireEvent.change(
    screen.getByLabelText("Blood glucose"),
    { target: { value } }
  );
}

function submit() {
  fireEvent.submit(
    document.querySelector("form")
  );
}

beforeEach(() => {
  mocks.post.mockReset().mockResolvedValue({});
  mocks.put.mockReset().mockResolvedValue({});
});

describe("Glucose reading form", () => {
  it("13 - Opens the reading dialog", () => {
    renderModal();

    expect(
      screen.getByRole("dialog")
    ).toBeInTheDocument();

    expect(
      screen.getByText("New glucose reading")
    ).toBeInTheDocument();
  });

  it("14 - Defaults to the morning time slot", () => {
    renderModal();

    expect(
      screen.getByLabelText("Time slot")
    ).toHaveValue("morning");
  });

  it("15 - Rejects empty glucose values", () => {
    renderModal();
    submit();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Please enter a glucose value."
    );

    expect(mocks.post).not.toHaveBeenCalled();
  });

  it("16 - Rejects values below 40", () => {
    renderModal();
    setValue("39");
    submit();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Enter a whole number between 40 and 600 mg/dL."
    );

    expect(mocks.post).not.toHaveBeenCalled();
  });

  it("17 - Rejects values above 600", () => {
    renderModal();
    setValue("601");
    submit();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Enter a whole number between 40 and 600 mg/dL."
    );
  });

  it("18 - Rejects decimal glucose values", () => {
    renderModal();
    setValue("120.5");
    submit();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Enter a whole number between 40 and 600 mg/dL."
    );
  });

  it("19 - Rejects future reading dates", () => {
    renderModal();

    const tomorrow = new Date(
      `${todayDate()}T12:00:00Z`
    );

    tomorrow.setUTCDate(
      tomorrow.getUTCDate() + 1
    );

    fireEvent.change(
      screen.getByLabelText("Reading date"),
      {
        target: {
          value: tomorrow.toISOString().slice(0, 10),
        },
      }
    );

    setValue("120");
    submit();

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Date cannot be in the future."
    );
  });

  it("20 - Submits a valid reading", async () => {
    const { onSuccess, onClose } = renderModal();

    setValue("120");
    submit();

    await waitFor(() => {
      expect(mocks.post).toHaveBeenCalledWith(
        "/readings",
        {
          reading_date: todayDate(),
          time_slot: "morning",
          value: 120,
        }
      );

      expect(onSuccess).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("21 - Accepts the minimum boundary of 40", async () => {
    renderModal();
    setValue("40");
    submit();

    await waitFor(() => {
      expect(mocks.post).toHaveBeenCalledWith(
        "/readings",
        expect.objectContaining({ value: 40 })
      );
    });
  });

  it("22 - Accepts the maximum boundary of 600", async () => {
    renderModal();
    setValue("600");
    submit();

    await waitFor(() => {
      expect(mocks.post).toHaveBeenCalledWith(
        "/readings",
        expect.objectContaining({ value: 600 })
      );
    });
  });

  it("23 - Updates existing readings", async () => {
    renderModal({
      reading: {
        id: "reading-123",
        reading_date: todayDate(),
        time_slot: "after_lunch",
        value: 140,
      },
    });

    expect(
      screen.getByLabelText("Blood glucose")
    ).toHaveValue(140);

    setValue("150");
    submit();

    await waitFor(() => {
      expect(mocks.put).toHaveBeenCalledWith(
        "/readings/reading-123",
        {
          reading_date: todayDate(),
          time_slot: "after_lunch",
          value: 150,
        }
      );
    });
  });

  it("24 - Displays backend duplicate slot errors", async () => {
    mocks.post.mockRejectedValue(
      new Error("You already have a morning reading.")
    );

    renderModal();
    setValue("120");
    submit();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "You already have a morning reading."
    );
  });

  it("25 - Cancels the dialog without saving", () => {
    const { onClose } = renderModal();

    fireEvent.click(
      screen.getByRole("button", { name: "Cancel" })
    );

    expect(onClose).toHaveBeenCalled();
    expect(mocks.post).not.toHaveBeenCalled();
  });
});