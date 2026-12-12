import React, { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import ChatPage from "./pages/ChatPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import { isAdminAuthenticated } from "./lib/api";

const GraphVisualizer = lazy(() => import("./pages/GraphVisualizer"));
const GraphRagPage = lazy(() => import("./pages/GraphRagPage"));

function AdminRoute({ children }) {
  if (!isAdminAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-skct-surface text-sm font-semibold text-skct-navy">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-card">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-skct-primary border-t-transparent" />
        Loading SKCT AI Assistant...
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public Routes (No Authentication Required) */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/chat" element={<ChatPage />} />

          {/* Optional Account Routes for Permanent History */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Protected Administrator & Project Demonstration Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <GraphRagPage />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/graph"
            element={
              <AdminRoute>
                <GraphVisualizer />
              </AdminRoute>
            }
          />

          {/* Legacy technical paths redirected behind admin guard */}
          <Route
            path="/graph"
            element={
              <AdminRoute>
                <Navigate to="/admin/graph" replace />
              </AdminRoute>
            }
          />
          <Route
            path="/graph-rag"
            element={
              <AdminRoute>
                <Navigate to="/admin/dashboard" replace />
              </AdminRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
