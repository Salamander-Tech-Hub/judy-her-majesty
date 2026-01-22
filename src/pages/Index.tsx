import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, BarChart3, Lock, Zap, CheckCircle, Twitter, Github, Send } from "lucide-react";
import judyMascot from "@/assets/judy.png";
const Index = () => {
  const navigate = useNavigate();
  const features = [{
    icon: Users,
    title: "Multi-Adjudicator Collaboration",
    description: "Enable multiple judges to score teams independently with real-time synchronization"
  }, {
    icon: BarChart3,
    title: "Flexible Scoring Categories",
    description: "Customize scoring categories and weights to match your hackathon's criteria"
  }, {
    icon: Lock,
    title: "Secure & Private",
    description: "Row-level security ensures judges only see their own scores until results are finalized"
  }, {
    icon: Zap,
    title: "Real-Time Validation",
    description: "Automatic validation ensures scores stay within defined ranges"
  }, {
    icon: CheckCircle,
    title: "Progress Tracking",
    description: "See which adjudicators have completed their scoring in real-time"
  }, {
    icon: BarChart3,
    title: "Comprehensive Results",
    description: "View aggregate scores, rankings, and export data for final tallying"
  }];
  return <div className="min-h-screen bg-gradient-hero overflow-hidden">
      {/* Subtle grid pattern background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                              linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
        backgroundSize: '60px 60px'
      }} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/50" />
      </div>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16 md:py-20 relative z-10">
        <div className="flex flex-col items-center text-center space-y-6 sm:space-y-8 max-w-4xl mx-auto">
          {/* Mascot */}
          <div className="relative">
            <div className="absolute inset-0 bg-secondary/30 rounded-2xl blur-2xl animate-pulse-glow" />
            <img src={judyMascot} alt="Judy the Judge - Hackathon Adjudication Mascot" className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-2xl shadow-glow object-cover" />
          </div>
          
          {/* Title with staggered animation */}
          <div className="space-y-3 sm:space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold text-foreground opacity-0 animate-slide-up" style={{
            animationDelay: "0.2s"
          }}>Judy, Her Majesty</h1>
            <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl px-4 opacity-0 animate-slide-up" style={{
            animationDelay: "0.4s"
          }}>
              Collaborative Hackathon Adjudication Platform
            </p>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl px-4 opacity-0 animate-slide-up" style={{
            animationDelay: "0.6s"
          }}>
              Streamline your hackathon judging with collaborative scoring, 
              real-time validation, and comprehensive result tracking
            </p>
          </div>

          {/* Buttons with scale animation */}
          <div className="flex flex-col sm:flex-row gap-4 opacity-0 animate-scale-in" style={{
          animationDelay: "0.8s"
        }}>
            <Button size="lg" onClick={() => navigate("/auth")} className="bg-gradient-primary hover:opacity-90 text-lg px-8 shadow-lg hover:shadow-glow transition-all duration-300 hover:scale-105">
              Get Started
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/auth")} className="text-lg px-8 hover:bg-secondary/20 transition-all duration-300 hover:scale-105">
              Sign In
            </Button>
          </div>
          
          <Button variant="link" onClick={() => navigate("/guide")} className="text-primary text-base underline underline-offset-4 hover:text-primary/80 opacity-0 animate-slide-up" style={{
          animationDelay: "1s"
        }}>
            📖 Learn how Judy works →
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16 relative z-10">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-3 sm:mb-4 opacity-0 animate-slide-up" style={{
          animationDelay: "0.2s"
        }}>
            Everything You Need for Fair Judging
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto px-4 opacity-0 animate-slide-up" style={{
          animationDelay: "0.4s"
        }}>
            Built specifically for hackathon organizers and judges
          </p>
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
          {features.map((feature, index) => <Card key={index} className="group border-border/50 shadow-lg hover:shadow-glow transition-all duration-500 hover:-translate-y-2 hover:border-secondary/50 opacity-0 animate-scale-in cursor-default" style={{
          animationDelay: `${0.6 + index * 0.1}s`
        }}>
              <CardContent className="pt-6">
                <div className="bg-secondary/20 p-3 rounded-xl w-fit mb-4 group-hover:bg-secondary/40 group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="w-6 h-6 text-primary group-hover:text-primary/80 transition-colors" />
                </div>
                <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>)}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-12 sm:py-20 relative z-10">
        <Card className="border-border/50 shadow-xl bg-gradient-primary text-primary-foreground overflow-hidden relative opacity-0 animate-scale-in" style={{
        animationDelay: "1.2s"
      }}>
          {/* Shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" style={{
          backgroundSize: "200% 100%"
        }} />
          
          <CardContent className="py-8 sm:py-12 text-center px-4 relative z-10">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-3 sm:mb-4">
              Ready to Transform Your Hackathon Judging?
            </h2>
            <p className="text-base sm:text-lg mb-6 sm:mb-8 opacity-90 max-w-2xl mx-auto">
              Join organizers using Judy to make their hackathon judging fair, 
              efficient, and transparent
            </p>
            <Button size="lg" onClick={() => navigate("/auth")} className="bg-background text-foreground hover:bg-background/90 text-base sm:text-lg px-6 sm:px-8 w-full sm:w-auto hover:scale-105 transition-transform duration-300">
              Create Your First Judy
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8 relative z-10">
        <div className="container mx-auto px-4 text-center text-muted-foreground space-y-4">
          <div className="flex justify-center gap-4">
            <a href="https://twitter.com/andrewkimjoseph" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full hover:bg-secondary/30 transition-colors">
              <Twitter className="w-5 h-5 hover:text-primary transition-colors" />
            </a>
            <a href="https://github.com/andrewkimjoseph" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full hover:bg-secondary/30 transition-colors">
              <Github className="w-5 h-5 hover:text-primary transition-colors" />
            </a>
            <a href="https://t.me/andrewkimjoseph" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full hover:bg-secondary/30 transition-colors">
              <Send className="w-5 h-5 hover:text-primary transition-colors" />
            </a>
          </div>
          <p className="text-sm">© 2026 Judy, Her Majesty • Built for hackathon communities.• Built for hackathon communities.• Built for hackathon communities.<span className="mx-2 text-border">•</span> Built for hackathon communities.</p>
          <p className="text-xs opacity-75">
            Created with <span className="text-primary">❤️</span> by <span className="font-medium text-foreground/80">Andrew Kim Joseph</span> for <a href="https://github.com/Salamander-Tech-Hub" target="_blank" rel="noopener noreferrer" className="font-medium text-foreground/80 hover:text-primary transition-colors underline-offset-2 hover:underline">Salamander Tech Hub</a>
          </p>
        </div>
      </footer>
    </div>;
};
export default Index;