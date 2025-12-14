import { Link, useLocation } from "react-router-dom";
import { PenLine, Eye, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-display text-xl font-bold text-foreground">ABWhisper</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Button
            variant={location.pathname === "/" ? "secondary" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/" className="flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Feed</span>
            </Link>
          </Button>
          <Button
            variant={location.pathname === "/submit" ? "default" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/submit" className="flex items-center gap-1.5">
              <PenLine className="h-4 w-4" />
              <span className="hidden sm:inline">Share</span>
            </Link>
          </Button>
          <Button
            variant={location.pathname === "/admin" ? "secondary" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/admin" className="flex items-center gap-1.5">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
