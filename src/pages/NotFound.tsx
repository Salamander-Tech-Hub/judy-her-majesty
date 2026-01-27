import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";
import judyMascot from "@/assets/judy.png";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-hero overflow-hidden">
      {/* Subtle grid pattern background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                              linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/50" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 min-h-screen flex items-center justify-center relative z-10">
        <div className="flex flex-col items-center text-center space-y-6 sm:space-y-8 max-w-2xl mx-auto">
          {/* Mascot with confused expression overlay effect */}
          <div className="relative">
            <div className="absolute inset-0 bg-secondary/30 rounded-2xl blur-2xl animate-pulse-glow" />
            <img
              src={judyMascot}
              alt="Judy looking confused"
              className="relative w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 rounded-2xl shadow-glow object-cover opacity-0 animate-scale-in"
              style={{ animationDelay: "0.1s" }}
            />
          </div>

          {/* 404 Title */}
          <div className="space-y-3 sm:space-y-4">
            <h1
              className="text-6xl sm:text-7xl md:text-8xl font-display font-bold text-foreground opacity-0 animate-slide-up"
              style={{ animationDelay: "0.2s" }}
            >
              404
            </h1>
            <h2
              className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-foreground opacity-0 animate-slide-up"
              style={{ animationDelay: "0.4s" }}
            >
              Page Not Found
            </h2>
            <p
              className="text-base sm:text-lg text-muted-foreground max-w-md px-4 opacity-0 animate-slide-up"
              style={{ animationDelay: "0.6s" }}
            >
              Looks like this page didn't make it past the judging round.
              Even Her Majesty couldn't find what you're looking for.
            </p>
          </div>

          {/* Buttons */}
          <div
            className="flex flex-col sm:flex-row gap-4 opacity-0 animate-scale-in"
            style={{ animationDelay: "0.8s" }}
          >
            <Button
              size="lg"
              onClick={() => navigate("/")}
              className="bg-gradient-primary hover:opacity-90 text-lg px-8 shadow-lg hover:shadow-glow transition-all duration-300 hover:scale-105"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Home
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate(-1)}
              className="text-lg px-8 hover:bg-secondary/20 transition-all duration-300 hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Button>
          </div>

          {/* Helpful link */}
          <Button
            variant="link"
            onClick={() => navigate("/guide")}
            className="text-primary text-base underline underline-offset-4 hover:text-primary/80 opacity-0 animate-slide-up"
            style={{ animationDelay: "1s" }}
          >
            Need help? Check out the guide →
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
