import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BookOpen, LogOut, Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

interface NavbarProps {
  user?: { email?: string } | null;
  role?: string | null;
}

const Navbar = ({ user, role }: NavbarProps) => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const isVerified = role === "verified_educator" || role === "moderator";

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold text-primary">
          <BookOpen className="h-6 w-6" />
          <span className="hidden sm:inline">AI Learning Activity Repository</span>
        </Link>

        {user && (
          <>
            <div className="hidden md:flex items-center gap-4">
              {isVerified && (
                <>
                  <Link to="/browse" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Browse Activities
                  </Link>
                  <Link to="/submit" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    Submit Activity
                  </Link>
                </>
              )}
              {role === "moderator" && (
                <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Moderator Dashboard
                </Link>
              )}
              <span className="text-xs text-muted-foreground">{user.email}</span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-1" /> Logout
              </Button>
            </div>

            <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {mobileOpen && (
              <div className="absolute top-16 left-0 right-0 bg-background border-b p-4 flex flex-col gap-3 md:hidden">
                {isVerified && (
                  <>
                    <Link to="/browse" className="text-sm" onClick={() => setMobileOpen(false)}>Browse Activities</Link>
                    <Link to="/submit" className="text-sm" onClick={() => setMobileOpen(false)}>Submit Activity</Link>
                  </>
                )}
                {role === "moderator" && (
                  <Link to="/admin" className="text-sm" onClick={() => setMobileOpen(false)}>Moderator Dashboard</Link>
                )}
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-1" /> Logout
                </Button>
              </div>
            )}
          </>
        )}

        {!user && (
          <Link to="/auth?mode=request">
            <Button size="sm">Request Access / Log In</Button>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
