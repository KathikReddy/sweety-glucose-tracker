import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    login: mocks.login,
    register: mocks.register,
  }),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  };
});

vi.mock("../services/api", () => ({
  getErrorMessage: (error) => error.message,
}));

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function renderPage(Component) {
  return render(
    <MemoryRouter>
      <Component />
    </MemoryRouter>
  );
}

function fillLogin() {
  fireEvent.change(
    screen.getByLabelText("Email address"),
    { target: { value: "patient@example.com" } }
  );

  fireEvent.change(
    document.querySelector('input[type="password"]'),
    { target: { value: "Password123!" } }
  );
}

function fillRegistration(name, password) {
  fireEvent.change(
    screen.getByLabelText("Full name"),
    { target: { value: name } }
  );

  fireEvent.change(
    screen.getByLabelText("Email address"),
    { target: { value: "patient@example.com" } }
  );

  fireEvent.change(
    document.querySelector('input[type="password"]'),
    { target: { value: password } }
  );
}

beforeEach(() => {
  mocks.login.mockReset().mockResolvedValue({});
  mocks.register.mockReset().mockResolvedValue({});
  mocks.navigate.mockReset();
});

describe("Login page", () => {
  it("01 - Renders the login form", () => {
    renderPage(Login);

    expect(
      screen.getByLabelText("Email address")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Sign in" })
    ).toBeInTheDocument();
  });

  it("02 - Submits valid login credentials", async () => {
    renderPage(Login);
    fillLogin();

    fireEvent.click(
      screen.getByRole("button", { name: "Sign in" })
    );

    await waitFor(() => {
      expect(mocks.login).toHaveBeenCalledWith({
        email: "patient@example.com",
        password: "Password123!",
      });
    });
  });

  it("03 - Navigates to dashboard after login", async () => {
    renderPage(Login);
    fillLogin();

    fireEvent.click(
      screen.getByRole("button", { name: "Sign in" })
    );

    await waitFor(() => {
      expect(mocks.navigate).toHaveBeenCalledWith(
        "/",
        { replace: true }
      );
    });
  });

  it("04 - Displays invalid credential errors", async () => {
    mocks.login.mockRejectedValue(
      new Error("Invalid email or password.")
    );

    renderPage(Login);
    fillLogin();

    fireEvent.click(
      screen.getByRole("button", { name: "Sign in" })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Invalid email or password.");
  });

  it("05 - Supports demo account login", async () => {
    renderPage(Login);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Try demo account",
      })
    );

    await waitFor(() => {
      expect(mocks.login).toHaveBeenCalledWith({
        email: "demo@sweety.example",
        password: "SweetyDemo123",
      });
    });
  });

  it("06 - Provides registration navigation", () => {
    renderPage(Login);

    expect(
      screen.getByRole("link", {
        name: "Create an account",
      })
    ).toHaveAttribute("href", "/register");
  });
});

describe("Registration page", () => {
  it("07 - Renders registration fields", () => {
    renderPage(Register);

    expect(
      screen.getByLabelText("Full name")
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Email address")
    ).toBeInTheDocument();
  });

  it("08 - Registers a valid user", async () => {
    renderPage(Register);
    fillRegistration("Test Patient", "Password123!");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Create account",
      })
    );

    await waitFor(() => {
      expect(mocks.register).toHaveBeenCalledWith({
        name: "Test Patient",
        email: "patient@example.com",
        password: "Password123!",
      });
    });
  });

  it("09 - Rejects short names", () => {
    renderPage(Register);
    fillRegistration("A", "Password123!");

    fireEvent.submit(
      document.querySelector("form")
    );

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent("Please enter your full name.");

    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("10 - Rejects short passwords", () => {
    renderPage(Register);
    fillRegistration("Test Patient", "123");

    fireEvent.submit(
      document.querySelector("form")
    );

    expect(
      screen.getByRole("alert")
    ).toHaveTextContent(
      "Password must contain at least 8 characters."
    );

    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("11 - Displays duplicate email errors", async () => {
    mocks.register.mockRejectedValue(
      new Error("Email already registered.")
    );

    renderPage(Register);
    fillRegistration("Test Patient", "Password123!");

    fireEvent.submit(
      document.querySelector("form")
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Email already registered.");
  });

  it("12 - Provides login navigation", () => {
    renderPage(Register);

    expect(
      screen.getByRole("link", { name: "Sign in" })
    ).toHaveAttribute("href", "/login");
  });
});