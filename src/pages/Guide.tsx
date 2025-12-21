import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Users, 
  Trophy, 
  ClipboardList, 
  Star,
  Lock,
  Unlock,
  Eye,
  Plus,
  LogIn,
  
  ArrowRight,
  X,
  Save,
  LogOut,
  BookOpen,
  FileText
} from "lucide-react";
import judyMascot from "@/assets/judy.png";

const Guide = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={judyMascot} alt="Judy" className="w-8 h-8 rounded-lg object-cover" />
            <span className="font-display text-xl font-bold">Judy</span>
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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <h1 className="text-4xl font-display font-bold mb-2">Platform Guide</h1>
        <p className="text-muted-foreground text-lg mb-8">
          Learn how to use Judy for hackathon adjudication
        </p>

        {/* Table of Contents */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Quick Navigation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              <a href="#getting-started" className="text-primary hover:underline text-sm">1. Getting Started</a>
              <a href="#create-judy" className="text-primary hover:underline text-sm">2. Create a Judy</a>
              <a href="#add-adjudicators" className="text-primary hover:underline text-sm">3. Add Adjudicators</a>
              <a href="#add-teams" className="text-primary hover:underline text-sm">4. Add Teams</a>
              <a href="#scoring" className="text-primary hover:underline text-sm">5. Scoring (Adjudicators)</a>
              <a href="#view-results" className="text-primary hover:underline text-sm">6. View Results</a>
            </div>
          </CardContent>
        </Card>

        {/* Section 1: Getting Started */}
        <section id="getting-started" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <LogIn className="h-6 w-6 text-primary" />
            1. Getting Started
          </h2>
          <p className="text-muted-foreground mb-4">
            Before using Judy, you need to create an account. All users (creators and adjudicators) must have registered accounts.
          </p>
          
          {/* Actual Auth UI Mock */}
          <div className="border rounded-lg p-6 bg-gradient-hero mb-4">
            <div className="w-full max-w-md mx-auto space-y-6">
              <div className="text-center space-y-2">
                <div className="flex justify-center mb-4">
                  <img src={judyMascot} alt="Judy" className="w-20 h-20 rounded-2xl shadow-glow object-cover" />
                </div>
                <h1 className="text-4xl font-display font-bold text-foreground">Judy</h1>
                <p className="text-muted-foreground">Collaborative Hackathon Adjudication</p>
              </div>

              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle>Create Account</CardTitle>
                  <CardDescription>Sign up to create and manage Judies</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <div className="h-10 bg-background rounded-md border text-sm flex items-center px-3 text-muted-foreground">
                      you@example.com
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <div className="h-10 bg-background rounded-md border text-sm flex items-center px-3 text-muted-foreground">
                      ••••••••
                    </div>
                  </div>
                  <div className="h-10 bg-gradient-primary rounded-md flex items-center justify-center text-primary-foreground font-medium">
                    Sign Up
                  </div>
                  <p className="text-center text-sm text-primary">Already have an account? Sign in</p>
                </CardContent>
              </Card>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic">
            ↑ The authentication screen. Create an account or sign in to access the dashboard.
          </p>
        </section>

        {/* Section 2: Create a Judy - Step 1 */}
        <section id="create-judy" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Plus className="h-6 w-6 text-primary" />
            2. Create a Judy (Campaign)
          </h2>
          <p className="text-muted-foreground mb-4">
            A "Judy" is an adjudication campaign. As a creator, you'll go through 5 steps: Title, Criteria, Categories, Adjudicators, and Teams.
          </p>

          {/* Progress Steps Mock */}
          <div className="border rounded-lg p-6 bg-gradient-hero mb-4">
            <div className="max-w-3xl mx-auto">
              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <Button variant="ghost" size="icon" className="shrink-0">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <div className="flex items-center gap-3">
                  <img src={judyMascot} alt="Judy" className="w-10 h-10 rounded-lg object-cover" />
                  <h1 className="text-2xl font-display font-bold">Create New Judy</h1>
                </div>
              </div>

              {/* Progress Indicators */}
              <div className="mb-6 flex justify-between items-center">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div key={s} className="flex items-center flex-1">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                        s <= 1
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {s}
                    </div>
                    {s < 5 && (
                      <div className={`flex-1 h-1 mx-2 ${s < 1 ? "bg-primary" : "bg-muted"}`} />
                    )}
                  </div>
                ))}
              </div>

              <Card className="shadow-lg border-border/50">
                <CardHeader>
                  <CardTitle>Campaign Details</CardTitle>
                  <CardDescription>Give your Judy a descriptive name</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Campaign Title</label>
                    <div className="h-10 bg-background rounded-md border text-sm flex items-center px-3 text-muted-foreground">
                      e.g., TechHacks 2024 Final Round
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <div className="space-y-0.5">
                      <label className="text-base font-medium">Test Campaign</label>
                      <p className="text-sm text-muted-foreground">
                        Test campaigns are only visible to creator and adjudicators
                      </p>
                    </div>
                    <div className="w-11 h-6 bg-muted rounded-full" />
                  </div>

                  <div className="flex justify-end">
                    <Button className="gap-2 bg-gradient-primary">
                      Next <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic mb-6">
            ↑ Step 1: Enter your campaign title. The progress bar shows your current step.
          </p>

          {/* Step 3: Categories */}
          <h3 className="text-xl font-semibold mb-3">Scoring Categories</h3>
          <p className="text-muted-foreground mb-4">
            Define the categories adjudicators will score teams on, along with maximum points for each.
          </p>
          
          <div className="border rounded-lg p-6 bg-card mb-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg">
                <span className="font-semibold">Total Max Score:</span>
                <Badge variant="secondary" className="text-lg">100</Badge>
              </div>

              <div className="space-y-2">
                {[
                  { name: "Identity", maxScore: 35 },
                  { name: "Specialness", maxScore: 25 },
                  { name: "UI/UX", maxScore: 20 },
                  { name: "Functionality", maxScore: 15 },
                  { name: "Bonus", maxScore: 5 },
                ].map((cat, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex-1">
                      <span className="font-medium">{cat.name}</span>
                      <span className="text-muted-foreground ml-2">(Max: {cat.maxScore})</span>
                    </div>
                    <Button variant="ghost" size="icon">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <div className="flex-1 h-10 bg-background rounded-md border text-sm flex items-center px-3 text-muted-foreground">
                  Category name
                </div>
                <div className="w-24 h-10 bg-background rounded-md border text-sm flex items-center px-3 text-muted-foreground">
                  Max
                </div>
                <Button variant="outline" className="gap-2">
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic">
            ↑ Step 3: Default categories are pre-filled. Add, remove, or modify categories as needed.
          </p>
        </section>

        {/* Section 3: Add Adjudicators */}
        <section id="add-adjudicators" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            3. Add Adjudicators
          </h2>
          <p className="text-muted-foreground mb-4">
            Invite judges by their email address. <strong>Important:</strong> Adjudicators must have an existing account before they can be added.
          </p>

          {/* Actual Adjudicators UI from CreateJudy */}
          <div className="border rounded-lg p-6 bg-card mb-4">
            <div className="space-y-4">
              <div className="p-3 bg-accent/20 rounded-lg text-sm">
                You need at least 3 adjudicators (currently: 2)
              </div>

              <div className="space-y-2">
                {["judge1@email.com", "judge2@email.com"].map((email, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span>{email}</span>
                    <Button variant="ghost" size="icon">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <div className="flex-1 h-10 bg-background rounded-md border text-sm flex items-center px-3 text-muted-foreground">
                  adjudicator@example.com
                </div>
                <Button variant="outline" className="gap-2">
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>
            </div>
          </div>
          
          <Card className="bg-amber-500/10 border-amber-500/20 mb-4">
            <CardContent className="pt-4">
              <p className="text-sm">
                <strong>Important:</strong> You (the creator) are automatically added to the adjudicator list, but <strong>you cannot score teams in your own Judy</strong>. 
                You can only view results and manage the campaign. Make sure to invite at least 2 other adjudicators who will do the actual scoring.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Section 4: Add Teams */}
        <section id="add-teams" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-primary" />
            4. Add Teams
          </h2>
          <p className="text-muted-foreground mb-4">
            Add the teams that will be scored. Each team needs a unique name.
          </p>

          {/* Actual Teams UI from CreateJudy */}
          <div className="border rounded-lg p-6 bg-card mb-4">
            <div className="space-y-4">
              <div className="space-y-2">
                {["Team Alpha", "Team Beta", "Team Gamma"].map((team, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <span className="font-medium">Team {index + 1}:</span>{" "}
                      <span>{team}</span>
                    </div>
                    <Button variant="ghost" size="icon">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <div className="flex-1 h-10 bg-background rounded-md border text-sm flex items-center px-3 text-muted-foreground">
                  Team name
                </div>
                <Button variant="outline" className="gap-2">
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" className="gap-2">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
                <Button className="gap-2 bg-gradient-primary">
                  Create Judy
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Scoring */}
        <section id="scoring" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Star className="h-6 w-6 text-primary" />
            5. Scoring Teams (Adjudicators Only)
          </h2>
          <p className="text-muted-foreground mb-4">
            <strong>Only invited adjudicators</strong> (not the creator) can access the scoring interface. 
            Adjudicators score each team across all categories. Scores cannot exceed the maximum defined for each category.
          </p>

          {/* Actual Adjudication UI */}
          <div className="border rounded-lg p-6 bg-gradient-hero mb-4">
            <div className="max-w-4xl mx-auto">
              {/* Header */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="icon">
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                  <div className="flex items-center gap-3">
                    <img src={judyMascot} alt="Judy" className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <h1 className="text-xl font-display font-bold">TechHacks 2024</h1>
                      <p className="text-sm text-muted-foreground">Adjudication</p>
                    </div>
                  </div>
                </div>
                <Button variant="outline" className="gap-2" size="sm">
                  <Eye className="w-4 h-4" /> View Results
                </Button>
              </div>

              {/* Criteria Banner */}
              <Card className="mb-6 border-primary/30 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-primary shrink-0" />
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">Adjudication Guidelines Available</p>
                      <p className="text-sm text-muted-foreground">Review the criteria before scoring teams</p>
                    </div>
                    <Button className="bg-gradient-primary">View Criteria</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Team Scoring Card */}
              <Card className="shadow-lg border-border/50">
                <CardHeader>
                  <CardTitle>Score Teams</CardTitle>
                </CardHeader>
                <CardContent>
                  <Card className="border-border/50">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-lg">#1 - Team Alpha</h3>
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">Total Score</div>
                            <div className="text-2xl font-bold">68</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                          {[
                            { name: "Identity", max: 35, val: 30 },
                            { name: "Specialness", max: 25, val: 20 },
                            { name: "UI/UX", max: 20, val: 10 },
                            { name: "Functionality", max: 15, val: 8 },
                            { name: "Bonus", max: 5, val: 0 },
                          ].map((cat) => (
                            <div key={cat.name} className="space-y-2">
                              <label className="text-sm font-medium">
                                {cat.name}
                                <span className="text-xs text-muted-foreground ml-1">/{cat.max}</span>
                              </label>
                              <div className="h-10 bg-background rounded-md border flex items-center justify-center text-sm">
                                {cat.val}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium">
                            Narrative / Remark <span className="text-destructive">*</span>
                          </label>
                          <div className="min-h-[100px] bg-background rounded-md border p-3 text-sm text-muted-foreground">
                            Enter your narrative or remarks about this team's performance (required)
                          </div>
                        </div>

                        <Button className="w-full gap-2 bg-gradient-primary">
                          <Save className="w-4 h-4" /> Save
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="bg-blue-500/10 border-blue-500/20 mb-4">
            <CardContent className="pt-4">
              <p className="text-sm">
                <strong>Required:</strong> You must add a narrative/remark for each team explaining your scoring rationale before saving.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Section 6: Dashboard & Results */}
        <section id="view-results" className="mb-12 scroll-mt-20">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Eye className="h-6 w-6 text-primary" />
            6. Dashboard & Results
          </h2>
          <p className="text-muted-foreground mb-4">
            After logging in, you'll see the dashboard with all Judies you have access to. From there, you can view results, criteria, and manage campaigns.
          </p>

          {/* Dashboard UI */}
          <h3 className="text-xl font-semibold mb-3">Dashboard</h3>
          <div className="border rounded-lg p-6 bg-gradient-hero mb-4">
            <div className="max-w-4xl mx-auto">
              {/* Header */}
              <div className="flex items-center justify-between gap-2 mb-6 pb-4 border-b border-border/50">
                <div className="flex items-center gap-3">
                  <img src={judyMascot} alt="Judy" className="w-10 h-10 rounded-lg object-cover" />
                  <div>
                    <h1 className="text-2xl font-display font-bold">Judy</h1>
                    <p className="text-sm text-muted-foreground">creator@email.com</p>
                  </div>
                </div>
                <Button variant="ghost" className="gap-2">
                  <LogOut className="w-4 h-4" /> Logout
                </Button>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-display font-bold mb-2">All Judies</h2>
                  <p className="text-muted-foreground">View all hackathon adjudication campaigns</p>
                </div>
                <Button className="bg-gradient-primary gap-2">
                  <Plus className="w-4 h-4" /> Create New Judy
                </Button>
              </div>

              {/* Judy Card */}
              <Card className="hover:shadow-lg border-border/50">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle>TechHacks 2024 Final Round</CardTitle>
                      <CardDescription className="mt-2">Created 12/15/2024</CardDescription>
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge>Active</Badge>
                      <Badge variant="outline" className="text-xs">Creator</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>5 categories</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" className="gap-2 flex-1">
                        <BookOpen className="w-4 h-4" /> View Criteria
                      </Button>
                      <Button className="gap-2 flex-1">Explore</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic mb-6">
            ↑ The dashboard shows all Judies you created or are invited to adjudicate.
          </p>

          {/* Results Mock */}
          <h3 className="text-xl font-semibold mb-3">Results Page</h3>
          <div className="border rounded-lg p-6 bg-card mb-4">
            <h3 className="font-semibold mb-4">Final Rankings</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                <span className="text-2xl">🥇</span>
                <div className="flex-1">
                  <div className="font-medium">Team Alpha</div>
                  <div className="text-sm text-muted-foreground">Average: 68/100</div>
                </div>
                <div className="text-xl font-bold">68.0</div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                <span className="text-2xl">🥈</span>
                <div className="flex-1">
                  <div className="font-medium">Team Gamma</div>
                  <div className="text-sm text-muted-foreground">Average: 62/100</div>
                </div>
                <div className="text-xl font-bold">62.0</div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                <span className="text-2xl">🥉</span>
                <div className="flex-1">
                  <div className="font-medium">Team Beta</div>
                  <div className="text-sm text-muted-foreground">Average: 58/100</div>
                </div>
                <div className="text-xl font-bold">58.0</div>
              </div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic">
            ↑ Results show rankings with average scores. Adjudicator identities are anonymized (Adj. 1, Adj. 2, etc.).
          </p>
        </section>

        {/* Locking Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Lock className="h-6 w-6 text-primary" />
            Locking a Judy
          </h2>
          <p className="text-muted-foreground mb-4">
            Once all adjudicators have finished scoring, the creator can lock the Judy. 
            This prevents any further score changes and finalizes the results.
          </p>

          {/* Lock/Unlock Visual Mock */}
          <div className="border rounded-lg p-6 bg-card mb-4">
            <h3 className="font-semibold mb-4">Lock Controls (Results Page Header)</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              <Button variant="outline" className="gap-2 text-sm" size="sm">
                <Lock className="w-4 h-4" />
                Lock
              </Button>
              <span className="text-muted-foreground flex items-center">or</span>
              <Button variant="outline" className="gap-2 text-sm" size="sm">
                <Eye className="w-4 h-4" />
                Unlock
              </Button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Badge variant="default">Active</Badge>
                <span className="text-sm text-muted-foreground">Adjudicators can still modify their scores</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Badge variant="secondary">Locked</Badge>
                <span className="text-sm text-muted-foreground">No score changes allowed</span>
              </div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic mb-4">
            ↑ The lock button appears in the Results page header. Click to toggle between locked and unlocked states.
          </p>
          
          <Card className="bg-accent/10 border-accent/20">
            <CardContent className="pt-4">
              <p className="text-sm">
                <strong>Note:</strong> Locking a Judy is not permanent. You can unlock it at any time to allow adjudicators to make further score changes if needed.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Deleting Section */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <X className="h-6 w-6 text-destructive" />
            Deleting a Judy
          </h2>
          <p className="text-muted-foreground mb-4">
            As a creator, you can permanently delete a Judy if it's no longer needed. This can be done from 
            the Results page of the specific Judy.
          </p>

          {/* Delete Visual Mock */}
          <div className="border rounded-lg p-6 bg-card mb-4">
            <h3 className="font-semibold mb-4">Delete Button (Results Page Header)</h3>
            <div className="flex items-center gap-3 mb-6">
              <Button variant="outline" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8">
                <X className="w-4 h-4" />
              </Button>
              <span className="text-sm text-muted-foreground">Click to delete this Judy</span>
            </div>

            {/* Confirmation Dialog Mock */}
            <div className="border rounded-lg p-6 bg-background shadow-lg">
              <h4 className="font-semibold text-lg mb-2">Delete Judy</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Are you sure you want to delete "TechHacks 2024"? This action cannot be undone. 
                All teams, scores, and adjudicator data associated with this Judy will be permanently deleted.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button variant="destructive">Delete</Button>
              </div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic mb-4">
            ↑ A confirmation dialog appears before deletion. Click "Delete" to confirm or "Cancel" to abort.
          </p>
          
          <Card className="bg-destructive/10 border-destructive/20 mb-4">
            <CardContent className="pt-4">
              <p className="text-sm">
                <strong>Warning:</strong> Deleting a Judy is permanent and cannot be undone. All associated teams, 
                scores, adjudicator assignments, and criteria will be permanently removed.
              </p>
            </CardContent>
          </Card>

          <div className="border rounded-lg p-6 bg-card mb-4">
            <div className="space-y-4">
              <h3 className="font-semibold">To delete a Judy:</h3>
              <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                <li>Navigate to the Results page of the Judy you want to delete</li>
                <li>Click the <span className="text-destructive font-medium">trash icon</span> button in the header</li>
                <li>A confirmation dialog will appear asking you to confirm the deletion</li>
                <li>Click <span className="text-destructive font-medium">"Delete"</span> to permanently remove the Judy, or "Cancel" to abort</li>
              </ol>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="text-center py-8 border-t">
          <h3 className="text-xl font-bold mb-2">Ready to get started?</h3>
          <p className="text-muted-foreground mb-4">Create your first adjudication campaign now</p>
          <Link to="/auth">
            <Button size="lg" className="bg-gradient-primary">Get Started</Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Guide;
