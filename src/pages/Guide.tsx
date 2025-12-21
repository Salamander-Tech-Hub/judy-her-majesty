import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import judyMascot from "@/assets/judy.png";
import GuideContent from "@/components/GuideContent";

const Guide = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={judyMascot} alt="Judy" className="w-8 h-8 rounded-lg object-cover" />
            <span className="font-display text-xl font-bold">Judy, Her Majesty</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/auth">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
            <Link to="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <h1 className="text-4xl font-display font-bold mb-2">Platform Guide</h1>
        <p className="text-muted-foreground text-lg mb-8">
          Learn how to use Judy for hackathon adjudication
        </p>

        <GuideContent showCTA={true} />
      </main>
    </div>
  );
};

export default Guide;
