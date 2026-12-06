import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Pending from "./pages/Pending";
import Browse from "./pages/Browse";
import ActivityDetail from "./pages/ActivityDetail";
import Submit from "./pages/Submit";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: string[] }) => {
  const { user, role, loading, profileComplete } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (role === "moderator" && allowedRoles.includes("moderator")) return <>{children}</>;
  if (!profileComplete) return <Navigate to="/onboarding" replace />;
  if (!role || !allowedRoles.includes(role)) {
    if (role === "pending_approval") return <Navigate to="/pending" replace />;
    if (role === "rejected") return <Navigate to="/" replace />;
    return <Navigate to="/pending" replace />;
  }

  return <>{children}</>;
};

const OnboardingRoute = () => {
  const { user, role, loading, profileComplete } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (role === "moderator") return <Navigate to="/admin" replace />;
  if (profileComplete && role === "pending_approval") return <Navigate to="/pending" replace />;
  if (role === "verified_educator") return <Navigate to="/browse" replace />;

  return <Onboarding />;
};

const PendingRoute = () => {
  const { user, role, loading, profileComplete } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (role === "moderator") return <Navigate to="/admin" replace />;
  if (!profileComplete) return <Navigate to="/onboarding" replace />;
  if (role === "verified_educator") return <Navigate to="/browse" replace />;
  if (role === "rejected") return <Navigate to="/" replace />;

  return <Pending />;
};

const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, profileComplete, role } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <>{children}</>;

  // User is logged in — redirect based on state
  if (role === "moderator") return <Navigate to="/admin" replace />;
  if (!profileComplete) return <Navigate to="/onboarding" replace />;
  if (role === "pending_approval") return <Navigate to="/pending" replace />;
  if (role === "verified_educator") return <Navigate to="/browse" replace />;

  return <>{children}</>;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<AuthGate><Index /></AuthGate>} />
    <Route path="/auth" element={<Auth />} />
    <Route path="/onboarding" element={<OnboardingRoute />} />
    <Route path="/pending" element={<PendingRoute />} />
    <Route
      path="/browse"
      element={
        <ProtectedRoute allowedRoles={["verified_educator", "moderator"]}>
          <Browse />
        </ProtectedRoute>
      }
    />
    <Route
      path="/activity/:id"
      element={
        <ProtectedRoute allowedRoles={["verified_educator", "moderator"]}>
          <ActivityDetail />
        </ProtectedRoute>
      }
    />
    <Route
      path="/submit"
      element={
        <ProtectedRoute allowedRoles={["verified_educator", "moderator"]}>
          <Submit />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin"
      element={
        <ProtectedRoute allowedRoles={["moderator"]}>
          <Admin />
        </ProtectedRoute>
      }
    />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
