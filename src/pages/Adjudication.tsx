import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ArrowLeft, Save, BarChart3, BookOpen } from "lucide-react";
import judyMascot from "@/assets/judy.png";
import { handleDatabaseError } from "@/lib/errorHandler";

interface Category {
  name: string;
  maxScore: number;
}

interface Judy {
  id: string;
  title: string;
  categories: Category[];
  locked: boolean;
  criteria: string | null;
}

interface Team {
  id: string;
  team_name: string;
  team_number: number;
}

interface Score {
  [categoryName: string]: number;
}

const Adjudication = () => {
  const navigate = useNavigate();
  const { judyId } = useParams();
  const [judy, setJudy] = useState<Judy | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [scores, setScores] = useState<{ [teamId: string]: Score }>({});
  const [notes, setNotes] = useState<{ [teamId: string]: string }>({});
  const [savedScores, setSavedScores] = useState<{ [teamId: string]: boolean }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }
    setUserId(session.user.id);
    await fetchData(session.user.id);
  };

  const fetchData = async (currentUserId: string) => {
    try {
      // Fetch judy details
      const { data: judyData, error: judyError } = await supabase
        .from("judies")
        .select("*")
        .eq("id", judyId)
        .single();

      if (judyError) throw judyError;
      setJudy({ ...judyData, categories: judyData.categories as any as Category[] });

      // Check if user is the creator
      if (judyData.creator_id === currentUserId) {
        toast.error("Creators cannot adjudicate their own Judy");
        navigate("/dashboard");
        return;
      }

      // Check if user is an adjudicator
      const { data: adjData, error: adjError } = await supabase
        .from("judy_adjudicators")
        .select("*")
        .eq("judy_id", judyId)
        .eq("user_id", currentUserId)
        .single();

      if (adjError) {
        toast.error("You are not authorized to score this Judy");
        navigate("/dashboard");
        return;
      }

      // Fetch teams
      const { data: teamsData, error: teamsError } = await supabase
        .from("judy_teams")
        .select("*")
        .eq("judy_id", judyId)
        .order("team_number");

      if (teamsError) throw teamsError;
      setTeams(teamsData || []);

      // Fetch existing scores
      const { data: scoresData, error: scoresError } = await supabase
        .from("judy_scores")
        .select("*")
        .eq("judy_id", judyId)
        .eq("adjudicator_id", currentUserId);

      if (scoresError) throw scoresError;

      // Initialize scores state
      const initialScores: { [teamId: string]: Score } = {};
      const initialNotes: { [teamId: string]: string } = {};
      const savedStatus: { [teamId: string]: boolean } = {};
      
      teamsData?.forEach((team) => {
        const existingScore = scoresData?.find((s) => s.team_id === team.id);
        if (existingScore) {
          initialScores[team.id] = existingScore.scores as Score;
          initialNotes[team.id] = existingScore.notes || "";
          savedStatus[team.id] = true;
        } else {
          initialScores[team.id] = {};
          initialNotes[team.id] = "";
        }
      });

      setScores(initialScores);
      setNotes(initialNotes);
      setSavedScores(savedStatus);
    } catch (error: any) {
      handleDatabaseError(error, "load data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleScoreChange = (teamId: string, categoryName: string, value: string) => {
    const numValue = parseInt(value) || 0;
    const category = judy?.categories.find((c) => c.name === categoryName);
    
    if (category && numValue > category.maxScore) {
      toast.error(`Score cannot exceed ${category.maxScore}`);
      return;
    }

    setScores((prev) => ({
      ...prev,
      [teamId]: {
        ...prev[teamId],
        [categoryName]: numValue,
      },
    }));
    setSavedScores((prev) => ({ ...prev, [teamId]: false }));
  };

  const calculateTotal = (teamId: string) => {
    const teamScores = scores[teamId] || {};
    return Object.values(teamScores).reduce((sum, score) => sum + (score || 0), 0);
  };

  const handleNotesChange = (teamId: string, value: string) => {
    setNotes((prev) => ({
      ...prev,
      [teamId]: value,
    }));
    setSavedScores((prev) => ({ ...prev, [teamId]: false }));
  };

  const handleSave = async (teamId: string) => {
    if (!userId || !judy) return;

    const teamNotes = notes[teamId]?.trim();
    if (!teamNotes) {
      toast.error("Please add a narrative/remark before saving");
      return;
    }

    try {
      const teamScores = scores[teamId] || {};
      const totalScore = calculateTotal(teamId);

      const { error } = await supabase.from("judy_scores").upsert({
        judy_id: judyId!,
        adjudicator_id: userId,
        team_id: teamId,
        scores: teamScores,
        total_score: totalScore,
        notes: teamNotes,
      });

      if (error) throw error;

      setSavedScores((prev) => ({ ...prev, [teamId]: true }));
      toast.success("Scores saved successfully");
    } catch (error: any) {
      handleDatabaseError(error, "save scores");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!judy) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <p className="text-muted-foreground">Judy not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2 mb-2 sm:mb-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="shrink-0">
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div 
                className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:opacity-80 transition-opacity min-w-0"
                onClick={() => navigate("/dashboard")}
              >
                <img src={judyMascot} alt="Judy" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg shrink-0 object-cover" />
                <div className="min-w-0">
                  <h1 className="text-base sm:text-xl font-display font-bold truncate">{judy.title}</h1>
                  <p className="text-xs sm:text-sm text-muted-foreground">Adjudication</p>
                </div>
              </div>
            </div>
            <Button
              onClick={() => navigate(`/judy/${judyId}/results`)}
              variant="outline"
              className="gap-1 sm:gap-2 text-xs sm:text-sm shrink-0"
              size="sm"
            >
              <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">View Results</span>
              <span className="sm:hidden">Results</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {judy.criteria && (
          <Card className="mb-6 border-primary/30 bg-primary/5 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <BookOpen className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="font-semibold text-foreground">Adjudication Guidelines Available</p>
                    <p className="text-sm text-muted-foreground">Review the criteria before scoring teams</p>
                  </div>
                </div>
                <Button
                  onClick={() => navigate(`/judy/${judyId}/criteria`)}
                  className="bg-gradient-primary hover:opacity-90 w-full sm:w-auto"
                >
                  View Criteria
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {judy.locked && (
          <div className="mb-4 p-4 bg-accent/20 rounded-lg">
            <p className="font-semibold">This Judy is locked. No further changes can be made.</p>
          </div>
        )}

        <Card className="shadow-lg border-border/50 overflow-x-auto">
          <CardHeader>
            <CardTitle>Score Teams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {teams.map((team) => (
                <Card key={team.id} className="border-border/50">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-lg">
                            #{team.team_number} - {team.team_name}
                          </h3>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Total Score</div>
                          <div className="text-2xl font-bold">{calculateTotal(team.id)}</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                        {judy.categories.map((cat) => (
                          <div key={cat.name} className="space-y-2">
                            <label className="text-sm font-medium">
                              {cat.name}
                              <span className="text-xs text-muted-foreground ml-1">/{cat.maxScore}</span>
                            </label>
                            <Input
                              type="number"
                              min="0"
                              max={cat.maxScore}
                              value={scores[team.id]?.[cat.name] || ""}
                              onChange={(e) => handleScoreChange(team.id, cat.name, e.target.value)}
                              disabled={judy.locked}
                              className="text-center"
                            />
                          </div>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          Narrative / Remark <span className="text-destructive">*</span>
                        </label>
                        <Textarea
                          value={notes[team.id] || ""}
                          onChange={(e) => handleNotesChange(team.id, e.target.value)}
                          disabled={judy.locked}
                          placeholder="Enter your narrative or remarks about this team's performance (required)"
                          className="min-h-[100px]"
                        />
                      </div>

                      <Button
                        onClick={() => handleSave(team.id)}
                        disabled={judy.locked || savedScores[team.id]}
                        className="w-full gap-2 bg-gradient-primary"
                      >
                        <Save className="w-4 h-4" />
                        {savedScores[team.id] ? "Saved" : "Save"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Adjudication;
