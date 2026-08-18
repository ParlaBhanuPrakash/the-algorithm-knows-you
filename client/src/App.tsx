import { Routes, Route, Link, useLocation, Navigate, useNavigate } from "react-router-dom";
import { Brain, BarChart3, Network, Lightbulb, History, HelpCircle, Shield, Eye, Menu, X, Film, Bookmark, User, MessageSquare, PieChart } from "lucide-react";
import { useState, type ReactNode } from "react";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Analyzer from "./pages/Analyzer";
import InterestGraph from "./pages/InterestGraphPage";
import Recommendations from "./pages/Recommendations";
import HistoryPage from "./pages/HistoryPage";
import HowItWorks from "./pages/HowItWorks";
import Evaluation from "./pages/Evaluation";
import Privacy from "./pages/Privacy";
import ReelManager from "./pages/ReelManager";
import SavedContent from "./pages/SavedContent";
import Profile from "./pages/Profile";
import AnalyticsPage from "./pages/AnalyticsPage";
import FeedbackHistory from "./pages/FeedbackHistory";
import SignIn from "./pages/SignIn";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const authenticated = localStorage.getItem("algo_auth") === "true" && !!localStorage.getItem("algo_auth_user");
  return authenticated ? <>{children}</> : <Navigate to="/signin" replace />;
}

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { path: "/analyzer", label: "Analyzer", icon: Eye },
  { path: "/reel-manager", label: "Reels", icon: Film },
  { path: "/interest-graph", label: "Interest Graph", icon: Network },
  { path: "/recommendations", label: "Recommendations", icon: Lightbulb },
  { path: "/saved", label: "Saved", icon: Bookmark },
  { path: "/analytics", label: "Analytics", icon: PieChart },
  { path: "/feedback", label: "Feedback", icon: MessageSquare },
  { path: "/history", label: "History", icon: History },
  { path: "/profile", label: "Profile", icon: User },
  { path: "/how-it-works", label: "How It Works", icon: HelpCircle },
  { path: "/evaluation", label: "Evaluation", icon: BarChart3 },
  { path: "/privacy", label: "Privacy", icon: Shield },
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === "/";
  const isSignIn = location.pathname === "/signin";
  const isAuthenticated = localStorage.getItem("algo_auth") === "true" && !!localStorage.getItem("algo_auth_user");

  const logout = () => {
    localStorage.removeItem("algo_auth");
    localStorage.removeItem("algo_user");
    localStorage.removeItem("algo_auth_user");
    setMobileMenuOpen(false);
    navigate("/signin", { replace: true });
  };

  return (
    <div className="min-h-screen bg-dark-900">
      {!isLanding && !isSignIn && isAuthenticated && (
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link to="/" className="flex items-center gap-2 text-white font-semibold">
                <Brain className="w-6 h-6 text-accent-blue" />
                <span className="hidden sm:inline text-sm">The Algorithm Knows You</span>
              </Link>

              {/* Desktop nav */}
              <div className="hidden xl:flex items-center gap-0.5">
                {navItems.map(({ path, label, icon: Icon }) => (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-1 px-2 py-2 rounded-lg text-xs transition-colors ${
                      location.pathname === path
                        ? "bg-accent-blue/20 text-accent-blue"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </Link>
                ))}
              </div>

              <button
                onClick={logout}
                className="hidden xl:flex items-center gap-1 px-2 py-2 rounded-lg text-xs text-gray-400 hover:text-white hover:bg-white/5"
              >
                Sign out
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="xl:hidden p-2 rounded-lg text-gray-400 hover:text-white"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile nav */}
          {mobileMenuOpen && (
            <div className="xl:hidden glass border-t border-white/5 p-4 max-h-[70vh] overflow-y-auto">
              {navItems.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm transition-colors ${
                    location.pathname === path
                      ? "bg-accent-blue/20 text-accent-blue"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
              <button onClick={logout} className="w-full text-left flex items-center gap-2 px-4 py-3 rounded-lg text-sm text-gray-400 hover:text-white">
                Sign out
              </button>
            </div>
          )}
        </nav>
      )}

      {/* Demo mode notice */}
      {!isLanding && !isSignIn && isAuthenticated && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-accent-purple/10 border-b border-accent-purple/20 py-1 px-4 text-center text-xs text-accent-purple/80">
          Demo Mode: This application uses fictional Reel interactions. It does not access your Instagram or other social-media accounts.
        </div>
      )}

      <main className={isLanding || isSignIn ? "" : "pt-28 pb-8"}>
        <Routes>
          <Route path="/signin" element={<SignIn />} />
          <Route path="/" element={isAuthenticated ? <Landing /> : <Navigate to="/signin" replace />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/analyzer" element={<ProtectedRoute><Analyzer /></ProtectedRoute>} />
          <Route path="/reel-manager" element={<ProtectedRoute><ReelManager /></ProtectedRoute>} />
          <Route path="/interest-graph" element={<ProtectedRoute><InterestGraph /></ProtectedRoute>} />
          <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute><SavedContent /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute><FeedbackHistory /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/how-it-works" element={<ProtectedRoute><HowItWorks /></ProtectedRoute>} />
          <Route path="/evaluation" element={<ProtectedRoute><Evaluation /></ProtectedRoute>} />
          <Route path="/privacy" element={<ProtectedRoute><Privacy /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}
