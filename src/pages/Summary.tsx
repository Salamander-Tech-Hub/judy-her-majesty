import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Image } from "lucide-react";
import judyMascot from "@/assets/judy.png";
import { handleDatabaseError } from "@/lib/errorHandler";
import html2canvas from "html2canvas";

interface Category {
  name: string;
  maxScore: number;
}

interface Judy {
  id: string;
  title: string;
  categories: Category[];
  locked: boolean;
  creator_id: string;
  created_at: string;
}

interface Team {
  id: string;
  team_name: string;
  team_number: number;
}

interface Adjudicator {
  id: string;
  email: string;
  user_id: string | null;
}

interface ScoreData {
  team_id: string;
  adjudicator_id: string;
  scores: Record<string, number>;
  total_score: number;
  notes?: string;
}

const Summary = () => {
  const navigate = useNavigate();
  const { judyId } = useParams();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [judy, setJudy] = useState<Judy | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [adjudicators, setAdjudicators] = useState<Adjudicator[]>([]);
  const [scores, setScores] = useState<ScoreData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }
    await fetchData(session.user.id);
  };

  const fetchData = async (currentUserId: string) => {
    try {
      const { data: judyData, error: judyError } = await supabase
        .from("judies")
        .select("*")
        .eq("id", judyId)
        .single();

      if (judyError) throw judyError;
      
      setJudy({ ...judyData, categories: judyData.categories as unknown as Category[] });

      const { data: teamsData, error: teamsError } = await supabase
        .from("judy_teams")
        .select("*")
        .eq("judy_id", judyId)
        .order("team_number");

      if (teamsError) throw teamsError;
      setTeams(teamsData || []);

      const { data: adjData, error: adjError } = await supabase
        .from("judy_adjudicators")
        .select("*")
        .eq("judy_id", judyId);

      if (adjError) throw adjError;
      const nonCreatorAdj = (adjData || []).filter(adj => adj.user_id !== judyData.creator_id);
      setAdjudicators(nonCreatorAdj);

      const { data: scoresData, error: scoresError } = await supabase
        .from("judy_scores")
        .select("*")
        .eq("judy_id", judyId);

      if (scoresError) throw scoresError;
      setScores((scoresData || []).map(s => ({
        ...s,
        scores: s.scores as unknown as Record<string, number>
      })));
    } catch (error: any) {
      handleDatabaseError(error, "load summary data");
    } finally {
      setIsLoading(false);
    }
  };

  const getAverageScores = () => {
    const teamAverages: { [teamId: string]: { total: number; count: number } } = {};

    scores.forEach((score) => {
      if (!teamAverages[score.team_id]) {
        teamAverages[score.team_id] = { total: 0, count: 0 };
      }
      teamAverages[score.team_id].total += score.total_score;
      teamAverages[score.team_id].count += 1;
    });

    return Object.entries(teamAverages).map(([teamId, data]) => ({
      teamId,
      average: data.count > 0 ? data.total / data.count : 0,
    }));
  };

  const getRankings = () => {
    const averages = getAverageScores();
    return averages
      .sort((a, b) => b.average - a.average)
      .map((item, index) => ({
        ...item,
        rank: index + 1,
        team: teams.find((t) => t.id === item.teamId),
      }));
  };

  const getMaxPossibleScore = () => {
    if (!judy) return 0;
    return judy.categories.reduce((sum, cat) => sum + cat.maxScore, 0);
  };

  const getAdjudicatorLabel = (index: number) => `Adj. ${index + 1}`;

  const exportAsImage = async () => {
    if (!summaryRef.current || !judy) return;
    setIsExporting(true);
    
    try {
      const canvas = await html2canvas(summaryRef.current, {
        scale: 1.5,
        backgroundColor: '#1a1a2e',
        useCORS: true,
      });
      
      const link = document.createElement('a');
      link.download = `${judy.title}-summary.png`;
      link.href = canvas.toDataURL('image/jpeg', 0.9);
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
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

  const rankings = getRankings();
  const maxScore = getMaxPossibleScore();

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Navigation Header - Not included in export */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10 print:hidden">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate(`/judy/${judyId}/results`)}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/dashboard")}>
                <img src={judyMascot} alt="Judy" className="w-10 h-10 rounded-lg object-cover" />
                <div>
                  <h1 className="text-xl font-display font-bold">{judy.title}</h1>
                  <p className="text-sm text-muted-foreground">Summary Report</p>
                </div>
              </div>
            </div>
            <Button 
              onClick={exportAsImage} 
              className="gap-2 bg-gradient-primary"
              disabled={isExporting}
            >
              <Image className="w-4 h-4" />
              <span className="hidden sm:inline">Download Image</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Summary Content - This is what gets exported */}
      <div ref={summaryRef} className="container mx-auto px-4 py-8 space-y-8 bg-gradient-hero">
        {/* Header Section */}
        <div className="text-center space-y-4 pb-6 border-b border-border/50">
          <div className="flex justify-center">
            <img src={judyMascot} alt="Judy" className="w-20 h-20 rounded-xl object-cover" />
          </div>
          <h1 className="text-3xl font-display font-bold">{judy.title}</h1>
          <p className="text-muted-foreground">
            Adjudication Summary Report • {new Date(judy.created_at).toLocaleDateString()}
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            <Badge variant="secondary">{teams.length} Teams</Badge>
            <Badge variant="secondary">{adjudicators.length} Adjudicators</Badge>
            <Badge variant="secondary">{judy.categories.length} Categories</Badge>
            <Badge variant={judy.locked ? "default" : "outline"}>
              {judy.locked ? "Locked" : "In Progress"}
            </Badge>
          </div>
        </div>

        {/* Final Rankings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              🏆 Final Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Rank</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-right">Average Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankings.map((rank) => (
                  <TableRow key={rank.teamId}>
                    <TableCell>
                      <Badge 
                        variant={rank.rank === 1 ? "default" : rank.rank === 2 ? "secondary" : "outline"}
                        className={rank.rank === 1 ? "bg-yellow-500 text-black" : rank.rank === 2 ? "bg-gray-400 text-black" : rank.rank === 3 ? "bg-amber-700" : ""}
                      >
                        #{rank.rank}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{rank.team?.team_name}</TableCell>
                    <TableCell className="text-right font-mono">
                      {rank.average.toFixed(2)} / {maxScore}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Adjudicator Comments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              💬 Adjudicator Comments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {rankings.map((rank) => {
              const team = rank.team;
              if (!team) return null;
              const teamScores = scores.filter(s => s.team_id === team.id);
              const remarks = teamScores
                .filter(s => s.notes && s.notes.trim())
                .map((s, idx) => {
                  const adjIndex = adjudicators.findIndex(a => a.user_id === s.adjudicator_id);
                  return {
                    adjLabel: getAdjudicatorLabel(adjIndex >= 0 ? adjIndex : idx),
                    note: s.notes!
                  };
                });

              if (remarks.length === 0) return null;

              return (
                <div key={team.id} className="space-y-2">
                  <h4 className="font-semibold text-lg border-b border-border/50 pb-1">
                    <span className="text-muted-foreground mr-2">#{rank.rank}</span>
                    {team.team_name}
                  </h4>
                  <div className="space-y-3 pl-4">
                    {remarks.map((remark, idx) => (
                      <div key={idx} className="bg-muted/30 rounded-lg p-3">
                        <Badge variant="outline" className="mb-2">{remark.adjLabel}</Badge>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{remark.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {rankings.every(rank => {
              if (!rank.team) return true;
              const teamScores = scores.filter(s => s.team_id === rank.team!.id);
              return teamScores.every(s => !s.notes || !s.notes.trim());
            }) && (
              <p className="text-muted-foreground text-center py-4">No comments recorded.</p>
            )}
          </CardContent>
        </Card>

        {/* Detailed Scores by Adjudicator */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              📊 Detailed Scores by Adjudicator
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team</TableHead>
                  {adjudicators.map((_, idx) => (
                    <TableHead key={idx} className="text-center">
                      {getAdjudicatorLabel(idx)}
                    </TableHead>
                  ))}
                  <TableHead className="text-center font-bold">Average</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankings.map((rank) => {
                  const team = rank.team;
                  if (!team) return null;
                  const teamScores = scores.filter(s => s.team_id === team.id);
                  
                  return (
                    <TableRow key={team.id}>
                      <TableCell className="font-medium">
                        <span className="text-muted-foreground mr-2">#{rank.rank}</span>
                        {team.team_name}
                      </TableCell>
                      {adjudicators.map((adj, idx) => {
                        const score = teamScores.find(s => s.adjudicator_id === adj.user_id);
                        return (
                          <TableCell key={adj.id} className="text-center font-mono">
                            {score ? `${score.total_score}/${maxScore}` : "-"}
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-center font-mono font-bold">
                        {rank.average.toFixed(1)}/{maxScore}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              📋 Score Breakdown by Category
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team</TableHead>
                  {judy.categories.map((cat, idx) => (
                    <TableHead key={idx} className="text-center">
                      {cat.name} (/{cat.maxScore})
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankings.map((rank) => {
                  const team = rank.team;
                  if (!team) return null;
                  const teamScores = scores.filter(s => s.team_id === team.id);
                  
                  // Calculate average for each category
                  const categoryAverages = judy.categories.map((cat) => {
                    const catScores = teamScores
                      .map(s => s.scores?.[cat.name])
                      .filter(score => score !== undefined);
                    
                    if (catScores.length === 0) return null;
                    const avg = catScores.reduce((a, b) => a + b, 0) / catScores.length;
                    return avg;
                  });

                  return (
                    <TableRow key={team.id}>
                      <TableCell className="font-medium">
                        <span className="text-muted-foreground mr-2">#{rank.rank}</span>
                        {team.team_name}
                      </TableCell>
                      {categoryAverages.map((avg, idx) => (
                        <TableCell key={idx} className="text-center font-mono">
                          {avg !== null ? avg.toFixed(1) : "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground pt-6 border-t border-border/50">
          <p>Generated by Judy • {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
};

export default Summary;
