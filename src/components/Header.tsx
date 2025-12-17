import { Link } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
// import { UserAuth } from "./UserAuth"; // TEMPORARILY DISABLED

const Header = () => {
  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              Whisper
            </h1>
          </Link>
          <div className="flex items-center gap-2">
            {/* <UserAuth /> */}
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
