import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import Login from "../pages/Login";
import Signup from "../pages/Signup";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

function renderAuth() {
  render(<MemoryRouter initialEntries={["/login"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/student-dashboard" element={<h1>Student dashboard</h1>} />
      </Routes>
    </AuthProvider>
  </MemoryRouter>);
}

function enterLogin() {
  fireEvent.change(screen.getByLabelText("Email or username"), { target: { value: "student@example.test" } });
  fireEvent.change(screen.getByLabelText("Password", { exact: true }), { target: { value: "sample-pass" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

it("offers a signup handoff after a generic sign-in failure and rejects mismatched confirmation", async () => {
  const fetchStub = vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: "Invalid credentials" }), { status: 401 }));
  vi.stubGlobal("fetch", fetchStub);
  renderAuth();
  enterLogin();
  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
  fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
  expect(await screen.findByRole("heading", { name: "Create an account" })).toBeVisible();
  expect(screen.getByLabelText("Email", { exact: true })).toHaveValue("student@example.test");
  const password = screen.getByLabelText("Password", { exact: true });
  expect(password).toHaveValue("sample-pass");
  expect(password).toHaveAttribute("type", "password");
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  expect(screen.getByLabelText("Confirm password", { exact: true })).toHaveAttribute("type", "password");
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Test Student" } });
  fireEvent.change(screen.getByLabelText("Confirm password", { exact: true }), { target: { value: "different-pass" } });
  fireEvent.submit(screen.getByRole("button", { name: "Create account" }).closest("form")!);
  expect(screen.getByRole("alert")).toHaveTextContent("The passwords don’t match");
  expect(fetchStub).toHaveBeenCalledTimes(1);
});

it("opens the dashboard for a valid student session", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ token: "example", role: "student" })));
  renderAuth();
  enterLogin();
  expect(await screen.findByRole("heading", { name: "Student dashboard" })).toBeVisible();
});
