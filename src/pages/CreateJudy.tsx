import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import judyMascot from "@/assets/judy.png";
import { handleDatabaseError } from "@/lib/errorHandler";

interface Category {
  name: string;
  maxScore: number;
}

const CreateJudy = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  
  // Step 1: Title
  const [title, setTitle] = useState("");
  const [isTest, setIsTest] = useState(false);
  
  // Step 2: Criteria
  const [criteria, setCriteria] = useState("");
  
  // Step 3: Categories
  const [categories, setCategories] = useState<Category[]>([
    { name: "Identity", maxScore: 35 },
    { name: "Specialness", maxScore: 25 },
    { name: "UI/UX", maxScore: 20 },
    { name: "Functionality", maxScore: 15 },
    { name: "Bonus", maxScore: 5 },
  ]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryScore, setNewCategoryScore] = useState("");

  // Step 4: Adjudicators
  const [adjudicatorEmail, setAdjudicatorEmail] = useState("");
  const [adjudicators, setAdjudicators] = useState<string[]>([]);

  // Step 5: Teams
  const [teamName, setTeamName] = useState("");
  const [teams, setTeams] = useState<string[]>([]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
  };

  const totalMaxScore = categories.reduce((sum, cat) => sum + cat.maxScore, 0);

  const addCategory = () => {
    if (newCategoryName && newCategoryScore) {
      setCategories([...categories, { name: newCategoryName, maxScore: parseInt(newCategoryScore) }]);
      setNewCategoryName("");
      setNewCategoryScore("");
    }
  };

  const removeCategory = (index: number) => {
    setCategories(categories.filter((_, i) => i !== index));
  };

  const addAdjudicator = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (adjudicatorEmail && emailRegex.test(adjudicatorEmail)) {
      if (!adjudicators.includes(adjudicatorEmail)) {
        // Check if the user exists in the system using boolean function
        const { data: userExists } = await supabase.rpc('user_exists_by_email', {
          _email: adjudicatorEmail
        });
        
        if (!userExists) {
          toast.error("This user doesn't have an account yet. They need to sign up first.");
          return;
        }
        
        setAdjudicators([...adjudicators, adjudicatorEmail]);
        setAdjudicatorEmail("");
      } else {
        toast.error("This email is already added");
      }
    } else {
      toast.error("Please enter a valid email");
    }
  };

  const removeAdjudicator = (index: number) => {
    setAdjudicators(adjudicators.filter((_, i) => i !== index));
  };

  const addTeam = () => {
    if (teamName.trim()) {
      setTeams([...teams, teamName.trim()]);
      setTeamName("");
    }
  };

  const removeTeam = (index: number) => {
    setTeams(teams.filter((_, i) => i !== index));
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return title.trim().length > 0;
      case 2:
        return true; // Criteria is optional
      case 3:
        return categories.length > 0;
      case 4:
        return adjudicators.length >= 3;
      case 5:
        return teams.length >= 1;
      default:
        return false;
    }
  };

  const handleCreate = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Create Judy
      const { data: judy, error: judyError } = await supabase
        .from("judies")
        .insert([{
          title,
          criteria: criteria || null,
          categories: categories as any,
          creator_id: user.id,
          is_test: isTest,
        }])
        .select()
        .single();

      if (judyError) throw judyError;

      // Add adjudicators (including creator) - look up user IDs for all emails
      const allAdjudicators = [...new Set([user.email!, ...adjudicators])];
      
      // Look up user_id for each email using the database function
      const adjudicatorData = await Promise.all(
        allAdjudicators.map(async (email) => {
          // Use the original function to get actual user_id for insertion
          const { data: userId } = await supabase.rpc('get_user_id_by_email', {
            _email: email
          });
          
          return {
            judy_id: judy.id,
            email,
            user_id: userId,
            status: 'accepted'
          };
        })
      );
      
      const { error: adjError } = await supabase
        .from("judy_adjudicators")
        .insert(adjudicatorData);

      if (adjError) throw adjError;

      // Add teams
      const { error: teamsError } = await supabase.from("judy_teams").insert(
        teams.map((team, index) => ({
          judy_id: judy.id,
          team_name: team,
          team_number: index + 1,
        }))
      );

      if (teamsError) throw teamsError;

      toast.success("Judy created successfully!");
      navigate(`/judy/${judy.id}/results`);
    } catch (error: any) {
      handleDatabaseError(error, "create Judy");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img src={judyMascot} alt="Judy" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg shrink-0 object-cover" />
            <h1 className="text-lg sm:text-2xl font-display font-bold truncate">Create New Judy</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-3xl">
        {/* Progress Steps */}
        <div className="mb-6 sm:mb-8 flex justify-between items-center">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center flex-1">
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-sm sm:text-base font-semibold transition-colors ${
                  s <= step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {s}
              </div>
              {s < 5 && (
                <div
                  className={`flex-1 h-1 mx-1 sm:mx-2 transition-colors ${
                    s < step ? "bg-primary" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <Card className="shadow-lg border-border/50">
          <CardHeader>
            <CardTitle>
              {step === 1 && "Campaign Details"}
              {step === 2 && "Adjudication Criteria"}
              {step === 3 && "Configure Categories"}
              {step === 4 && "Add Adjudicators"}
              {step === 5 && "Add Teams"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Give your Judy a descriptive name"}
              {step === 2 && "Set guidelines for adjudicators (optional but recommended)"}
              {step === 3 && "Set up scoring categories and maximum scores"}
              {step === 4 && "Invite adjudicators to score (minimum 3 required)"}
              {step === 5 && "Add the teams that will be judged"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Title */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Campaign Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., TechHacks 2024 Final Round"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div className="space-y-0.5">
                    <Label htmlFor="is-test" className="text-base font-medium">
                      Test Campaign
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Test campaigns are only visible to creator and adjudicators
                    </p>
                  </div>
                  <Switch
                    id="is-test"
                    checked={isTest}
                    onCheckedChange={setIsTest}
                  />
                </div>
              </div>
            )}

            {/* Step 2: Criteria */}
            {step === 2 && (
              <div className="space-y-2">
                <Label htmlFor="criteria">Adjudication Guidelines & Criteria</Label>
                <textarea
                  id="criteria"
                  placeholder="Enter guidelines for adjudicators. For example:&#10;&#10;1. Do not leave a trace of your real name in the adjudication sheet.&#10;2. Keep the sheet clean to allow clean tallying at the end.&#10;3. Adjudicate along the following lines:&#10;   - Identity - Does it embody the vision?&#10;   - Specialness - Is it unique?&#10;   - UI/UX - Does it look good on mobile and web?&#10;   - Completeness - Does it work as intended?&#10;   - Bonus - Have they deployed it? Added comments?"
                  value={criteria}
                  onChange={(e) => setCriteria(e.target.value)}
                  className="flex min-h-[300px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  rows={12}
                />
                <p className="text-xs text-muted-foreground">
                  These guidelines will be shown to all adjudicators during scoring.
                </p>
              </div>
            )}

            {/* Step 3: Categories */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/20 rounded-lg">
                  <span className="font-semibold">Total Max Score:</span>
                  <Badge variant="secondary" className="text-lg">
                    {totalMaxScore}
                  </Badge>
                </div>

                <div className="space-y-2">
                  {categories.map((cat, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <div className="flex-1">
                        <span className="font-medium">{cat.name}</span>
                        <span className="text-muted-foreground ml-2">
                          (Max: {cat.maxScore})
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCategory(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="Category name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1"
                  />
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Max"
                      className="w-24"
                      value={newCategoryScore}
                      onChange={(e) => setNewCategoryScore(e.target.value)}
                      min="1"
                    />
                    <Button onClick={addCategory} variant="outline" className="gap-2 shrink-0">
                      <Plus className="w-4 h-4" />
                      <span className="hidden sm:inline">Add</span>
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Adjudicators */}
            {step === 4 && (
              <div className="space-y-4">
                {adjudicators.length < 3 && (
                  <div className="p-3 bg-accent/20 rounded-lg text-sm">
                    You need at least 3 adjudicators (currently: {adjudicators.length})
                  </div>
                )}

                <div className="space-y-2">
                  {adjudicators.map((email, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <span>{email}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeAdjudicator(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    type="email"
                    placeholder="adjudicator@example.com"
                    value={adjudicatorEmail}
                    onChange={(e) => setAdjudicatorEmail(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && addAdjudicator()}
                    className="flex-1"
                  />
                  <Button onClick={addAdjudicator} variant="outline" className="gap-2 shrink-0 w-full sm:w-auto">
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* Step 5: Teams */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  {teams.map((team, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <div>
                        <span className="font-medium">Team {index + 1}:</span>{" "}
                        <span>{team}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeTeam(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="Team name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && addTeam()}
                    className="flex-1"
                  />
                  <Button onClick={addTeam} variant="outline" className="gap-2 shrink-0 w-full sm:w-auto">
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-4">
              {step > 1 ? (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={!canProceed()}
                  className="gap-2 bg-gradient-primary"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleCreate}
                  disabled={!canProceed() || isLoading}
                  className="gap-2 bg-gradient-primary"
                >
                  {isLoading ? "Creating..." : "Create Judy"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CreateJudy;
