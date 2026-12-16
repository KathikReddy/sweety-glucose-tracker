import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";
import {
  HeartPulse,
  Construction,
} from "lucide-react";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import AppLayout from "./components/layout/AppLayout";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Readings = lazy(() => import("./pages/Readings"));
const Reports = lazy(() => import("./pages/Reports"));

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#f5f8f7]">
      <div className="bg-teal-50 p-5 rounded-3xl">
        <HeartPulse
          size={45}
          className="text-teal-700 animate-pulse"
        />
      </div>

      <h2 className="text-2xl font-extrabold text-teal-800">
        sweety.
      </h2>

      <p className="text-sm text-slate-500">
        Loading your personal workspace...
      </p>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return user ? (
    children
  ) : (
    <Navigate to="/login" replace />
  );
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return user ? (
    <Navigate to="/" replace />
  ) : (
    children
  );
}

function ComingSoon({ title }) {
  return (
    <AppLayout title={title}>
      <div className="surface-card p-12 text-center">
        <div className="w-20 h-20 mx-auto bg-teal-50 rounded-3xl flex items-center justify-center mb-6">
          <Construction
            size={36}
            className="text-teal-700"
          />
        </div>

        <h1 className="text-2xl font-extrabold">
          {title}
        </h1>

        <p className="text-slate-500 mt-3">
          This page is being prepared.
        </p>
      </div>
    </AppLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "14px",
              padding: "14px 18px",
              fontSize: "14px",
              fontWeight: 500,
              background: "#ffffff",
              color: "#172b2b",
              border: "1px solid #e1eae6",
              boxShadow: "0 8px 30px #0000000d",
            },
            success: {
              iconTheme: {
                primary: "#087f70",
                secondary: "#ffffff",
              },
            },
            error: {
              iconTheme: {
                primary: "#dc2626",
                secondary: "#ffffff",
              },
            },
          }}
        />

        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />

            <Route
              path="/register"
              element={
                <GuestRoute>
                  <Register />
                </GuestRoute>
              }
            />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/readings"
              element={
                <ProtectedRoute>
                  <Readings />
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <Reports />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ComingSoon title="My profile" />
                </ProtectedRoute>
              }
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}