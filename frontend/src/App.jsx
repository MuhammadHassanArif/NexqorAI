import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { CircleHelp } from "lucide-react";
import { AuthProvider } from "./context/AuthContext";
import { PublicLayout } from "./layouts/PublicLayout";
import { AuthLayout } from "./layouts/AuthLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { PublicOnlyRoute } from "./routes/PublicOnlyRoute";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { Home } from "./pages/public/Home";
import { Login } from "./pages/auth/Login";
import { Signup } from "./pages/auth/Signup";
import { Overview } from "./pages/dashboard/Overview";
import { Projects } from "./pages/dashboard/Projects";
import { ProjectDetail } from "./pages/dashboard/ProjectDetail";
import { Modules } from "./pages/dashboard/Modules";
import { ModuleWorkspace } from "./pages/dashboard/ModuleWorkspace";
import { GenerationHistory } from "./pages/dashboard/GenerationHistory";
import { Settings } from "./pages/dashboard/Settings";
import { Subscription } from "./pages/dashboard/Subscription";
import { ComingSoon } from "./pages/dashboard/ComingSoon";
import { ROUTES } from "./constants/routes";

export default function App() {
  return (
    // reducedMotion="user" turns off movement for people who enabled "reduce motion" on their device
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path={ROUTES.home} element={<Home />} />
            </Route>

            <Route element={<PublicOnlyRoute />}>
              <Route element={<AuthLayout />}>
                <Route path={ROUTES.login} element={<Login />} />
                <Route path={ROUTES.signup} element={<Signup />} />
              </Route>
            </Route>

            {/* Everything under /dashboard needs a login.
                To add a page: create it in pages/dashboard, add a route here and a link in the Sidebar. */}
            <Route element={<ProtectedRoute />}>
              <Route path={ROUTES.dashboard} element={<DashboardLayout />}>
                <Route index element={<Overview />} />
                <Route path="projects" element={<Projects />} />
                <Route path="projects/:projectId" element={<ProjectDetail />} />
                <Route path="modules" element={<Modules />} />
                <Route path="modules/:moduleId" element={<ModuleWorkspace />} />
                <Route path="history" element={<GenerationHistory />} />
                <Route path="settings" element={<Settings />} />
                <Route path="subscription" element={<Subscription />} />
                <Route
                  path="help"
                  element={
                    <ComingSoon
                      title="Help & Support"
                      icon={CircleHelp}
                      description="Guides and support will be added here."
                    />
                  }
                />
                <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}