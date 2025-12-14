import { Link, useLocation } from "react-router-dom";
import { PenLine, Eye, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-transform group-hover:scale-105">
            <Eye className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold text-foreground">Whisper</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Button
            variant={location.pathname === "/" ? "secondary" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/">
              <Eye className="h-4 w-4" />
              Feed
            </Link>
          </Button>
          <Button
            variant={location.pathname === "/submit" ? "default" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/submit">
              <PenLine className="h-4 w-4" />
              Share
            </Link>
          </Button>
          <Button
            variant={location.pathname === "/admin" ? "secondary" : "ghost"}
            size="sm"
            asChild
          >
            <Link to="/admin">
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
