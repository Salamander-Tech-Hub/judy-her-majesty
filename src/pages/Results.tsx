import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { ArrowLeft, Lock, Unlock, Download, ClipboardEdit, Users, Pencil, Trash2, Plus, RefreshCw, MessageSquare, FileText } from "lucide-react";
import judyMascot from "@/assets/judy.png";
import { handleDatabaseError } from "@/lib/errorHandler";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
  status: string;
}

interface ScoreData {
  team_id: string;
  adjudicator_id: string;
  scores: any;
  total_score: number;
  notes?: string;
}

const Results = () => {
  const navigate = useNavigate();
  const { judyId } = useParams();
  const [judy, setJudy] = useState<Judy | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [adjudicators, setAdjudicators] = useState<Adjudicator[]>([]);
  const [scores, setScores] = useState<ScoreData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreator, setIsCreator] = useState(false);
  const [isAdjudicator, setIsAdjudicator] = useState(false);
  const [isManageTeamsOpen, setIsManageTeamsOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamNumber, setNewTeamNumber] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTeamRemarks, setSelectedTeamRemarks] = useState<string | null>(null);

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
      // Fetch judy details
      const { data: judyData, error: judyError } = await supabase
        .from("judies")
        .select("*")
        .eq("id", judyId)
        .single();

      if (judyError) throw judyError;
      
      const judyObj = { ...judyData, categories: judyData.categories as any as Category[] };
      setJudy(judyObj);
      setIsCreator(judyData.creator_id === currentUserId);

      // Check if user is an adjudicator
      const { data: adjCheck } = await supabase
        .from("judy_adjudicators")
        .select("id")
        .eq("judy_id", judyId)
        .eq("user_id", currentUserId)
        .single();
      
      setIsAdjudicator(!!adjCheck);

      // Fetch teams
      const { data: teamsData, error: teamsError } = await supabase
        .from("judy_teams")
        .select("*")
        .eq("judy_id", judyId)
        .order("team_number");

      if (teamsError) throw teamsError;
      setTeams(teamsData || []);

      // Fetch adjudicators
      const { data: adjData, error: adjError } = await supabase
        .from("judy_adjudicators")
        .select("*")
        .eq("judy_id", judyId);

      if (adjError) throw adjError;
      // Filter out the creator from adjudicators list
      const nonCreatorAdjudicators = (adjData || []).filter(adj => adj.user_id !== judyData.creator_id);
      
      // Mask emails for non-creators to protect adjudicator privacy
      const isUserCreator = judyData.creator_id === currentUserId;
      const maskedAdjudicators = nonCreatorAdjudicators.map((adj, index) => ({
        ...adj,
        email: isUserCreator ? adj.email : `adjudicator-${index + 1}@hidden`
      }));
      setAdjudicators(maskedAdjudicators);

      // Fetch scores
      const { data: scoresData, error: scoresError } = await supabase
        .from("judy_scores")
        .select("*")
        .eq("judy_id", judyId);

      if (scoresError) throw scoresError;
      setScores(scoresData || []);
    } catch (error: any) {
      handleDatabaseError(error, "load data");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLock = async () => {
    if (!judy) return;

    try {
      const { error } = await supabase
        .from("judies")
        .update({ locked: !judy.locked })
        .eq("id", judyId);

      if (error) throw error;

      setJudy({ ...judy, locked: !judy.locked });
      toast.success(judy.locked ? "Judy unlocked" : "Judy locked");
    } catch (error: any) {
      handleDatabaseError(error, "toggle lock");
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
    const rankings = averages
      .sort((a, b) => b.average - a.average)
      .map((item, index) => ({
        ...item,
        rank: index + 1,
        team: teams.find((t) => t.id === item.teamId),
      }));
    return rankings;
  };

  const exportToCSV = () => {
    if (!judy) return;

    const rankings = getRankings();
    let csv = "Rank,Team,Average Score\n";
    
    rankings.forEach((rank) => {
      csv += `${rank.rank},${rank.team?.team_name},${rank.average.toFixed(2)}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${judy.title}-results.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleAddTeam = async () => {
    if (!newTeamName.trim() || !newTeamNumber) {
      toast.error("Please enter team name and number");
      return;
    }

    const teamNumber = parseInt(newTeamNumber);
    
    // Check for duplicate team number
    const duplicateNumber = teams.find((t) => t.team_number === teamNumber);
    if (duplicateNumber) {
      toast.error("A team with this number already exists");
      return;
    }

    // Check for duplicate team name
    const duplicateName = teams.find(
      (t) => t.team_name.toLowerCase() === newTeamName.trim().toLowerCase()
    );
    if (duplicateName) {
      toast.error("A team with this name already exists");
      return;
    }

    try {
      const { error } = await supabase.from("judy_teams").insert({
        judy_id: judyId!,
        team_name: newTeamName.trim(),
        team_number: teamNumber,
      });

      if (error) throw error;

      toast.success("Team added successfully");
      setNewTeamName("");
      setNewTeamNumber("");
      
      // Refresh data
      const { data: { session } } = await supabase.auth.getSession();
      if (session) await fetchData(session.user.id);
    } catch (error: any) {
      handleDatabaseError(error, "add team");
    }
  };

  const handleUpdateTeam = async (teamId: string, teamName: string, teamNumber: number) => {
    if (!teamName.trim()) {
      toast.error("Team name cannot be empty");
      return;
    }

    // Check for duplicate team number (excluding current team)
    const duplicateNumber = teams.find(
      (t) => t.team_number === teamNumber && t.id !== teamId
    );
    if (duplicateNumber) {
      toast.error("A team with this number already exists");
      return;
    }

    // Check for duplicate team name (excluding current team)
    const duplicateName = teams.find(
      (t) => t.team_name.toLowerCase() === teamName.trim().toLowerCase() && t.id !== teamId
    );
    if (duplicateName) {
      toast.error("A team with this name already exists");
      return;
    }

    try {
      const { error } = await supabase
        .from("judy_teams")
        .update({ team_name: teamName.trim(), team_number: teamNumber })
        .eq("id", teamId);

      if (error) throw error;

      toast.success("Team updated successfully");
      setEditingTeam(null);
      
      // Refresh data
      const { data: { session } } = await supabase.auth.getSession();
      if (session) await fetchData(session.user.id);
    } catch (error: any) {
      handleDatabaseError(error, "update team");
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm("Are you sure you want to delete this team? All associated scores will be deleted.")) {
      return;
    }

    try {
      const { error } = await supabase
        .from("judy_teams")
        .delete()
        .eq("id", teamId);

      if (error) throw error;

      toast.success("Team deleted successfully");
      
      // Refresh data
      const { data: { session } } = await supabase.auth.getSession();
      if (session) await fetchData(session.user.id);
    } catch (error: any) {
      handleDatabaseError(error, "delete team");
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await fetchData(session.user.id);
    }
    setIsRefreshing(false);
    toast.success("Data refreshed");
  };

  const handleDeleteJudy = async () => {
    if (!judy) return;

    try {
      const { error } = await supabase
        .from("judies")
        .delete()
        .eq("id", judyId);

      if (error) throw error;

      toast.success("Judy deleted successfully");
      navigate("/dashboard");
    } catch (error: any) {
      handleDatabaseError(error, "delete Judy");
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
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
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
                    <p className="text-xs sm:text-sm text-muted-foreground">Results & Summary</p>
                  </div>
                </div>
              </div>
              <Button 
                onClick={handleRefresh} 
                variant="outline" 
                size="icon"
                disabled={isRefreshing}
                className="shrink-0"
              >
                <RefreshCw className={`w-3 h-3 sm:w-4 sm:h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Primary Actions */}
              {isAdjudicator && !isCreator && (
                <Button 
                  onClick={() => navigate(`/judy/${judyId}`)} 
                  className="gap-2 bg-gradient-primary shadow-md"
                  size="sm"
                >
                  <ClipboardEdit className="w-4 h-4" />
                  <span className="hidden sm:inline">Score Teams</span>
                </Button>
              )}
              <Button 
                onClick={() => navigate(`/judy/${judyId}/summary`)} 
                variant="secondary"
                className="gap-2"
                size="sm"
              >
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">Summary</span>
              </Button>
              
              {/* Creator Actions - Icon buttons grouped */}
              {isCreator && (
                <div className="flex items-center gap-1 ml-2 pl-2 border-l border-border/50">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <Dialog open={isManageTeamsOpen} onOpenChange={setIsManageTeamsOpen}>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Users className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Manage Teams</DialogTitle>
                              <DialogDescription>
                                Add, edit, or remove teams from this campaign.
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4">
                              <Card>
                                <CardHeader>
                                  <CardTitle className="text-sm">Add New Team</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                  <div className="grid grid-cols-3 gap-3">
                                    <Input
                                      placeholder="Team Number"
                                      type="number"
                                      value={newTeamNumber}
                                      onChange={(e) => setNewTeamNumber(e.target.value)}
                                    />
                                    <Input
                                      placeholder="Team Name"
                                      value={newTeamName}
                                      onChange={(e) => setNewTeamName(e.target.value)}
                                      className="col-span-2"
                                    />
                                  </div>
                                  <Button onClick={handleAddTeam} className="w-full gap-2 bg-gradient-primary">
                                    <Plus className="w-4 h-4" />
                                    Add Team
                                  </Button>
                                </CardContent>
                              </Card>

                              <div className="space-y-2">
                                <h3 className="font-semibold text-sm">Current Teams</h3>
                                {teams.map((team) => (
                                  <Card key={team.id}>
                                    <CardContent className="pt-4">
                                      {editingTeam?.id === team.id ? (
                                        <div className="space-y-3">
                                          <div className="grid grid-cols-3 gap-3">
                                            <Input
                                              type="number"
                                              value={editingTeam.team_number}
                                              onChange={(e) =>
                                                setEditingTeam({
                                                  ...editingTeam,
                                                  team_number: parseInt(e.target.value) || 0,
                                                })
                                              }
                                            />
                                            <Input
                                              value={editingTeam.team_name}
                                              onChange={(e) =>
                                                setEditingTeam({
                                                  ...editingTeam,
                                                  team_name: e.target.value,
                                                })
                                              }
                                              className="col-span-2"
                                            />
                                          </div>
                                          <div className="flex gap-2">
                                            <Button
                                              size="sm"
                                              onClick={() =>
                                                handleUpdateTeam(
                                                  editingTeam.id,
                                                  editingTeam.team_name,
                                                  editingTeam.team_number
                                                )
                                              }
                                              className="flex-1 bg-gradient-primary"
                                            >
                                              Save
                                            </Button>
                                            <Button
                                              size="sm"
                                              variant="outline"
                                              onClick={() => setEditingTeam(null)}
                                              className="flex-1"
                                            >
                                              Cancel
                                            </Button>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <span className="font-semibold">#{team.team_number}</span>
                                            <span className="ml-3">{team.team_name}</span>
                                          </div>
                                          <div className="flex gap-2">
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => setEditingTeam(team)}
                                            >
                                              <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button
                                              size="sm"
                                              variant="ghost"
                                              onClick={() => handleDeleteTeam(team.id)}
                                            >
                                              <Trash2 className="w-4 h-4 text-destructive" />
                                            </Button>
                                          </div>
                                        </div>
                                      )}
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>Manage Teams</TooltipContent>
                  </Tooltip>
                  
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button onClick={exportToCSV} variant="ghost" size="icon" className="h-8 w-8">
                        <Download className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Export CSV</TooltipContent>
                  </Tooltip>
                  
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button onClick={toggleLock} variant="ghost" size="icon" className="h-8 w-8">
                        {judy.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{judy.locked ? "Unlock Judy" : "Lock Judy"}</TooltipContent>
                  </Tooltip>
                  
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Judy</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{judy.title}"? This action cannot be undone. 
                                All teams, scores, and adjudicator data associated with this Judy will be permanently deleted.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleDeleteJudy}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>Delete Judy</TooltipContent>
                  </Tooltip>
                </div>
              )}
          </div>
        </div>
      </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {/* Rankings Card */}
        <Card className="mb-4 sm:mb-6 shadow-lg border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg sm:text-xl">
              Final Rankings
              <Badge variant={judy.locked ? "secondary" : "default"}>
                {judy.locked ? "Locked" : "Active"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Rank</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-right">Average Score</TableHead>
                  <TableHead className="w-20 text-center">Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {getRankings().map((rank) => (
                  <TableRow key={rank.teamId}>
                    <TableCell className="font-bold text-lg">
                      {rank.rank === 1 && "🥇"}
                      {rank.rank === 2 && "🥈"}
                      {rank.rank === 3 && "🥉"}
                      {rank.rank > 3 && rank.rank}
                    </TableCell>
                    <TableCell className="font-medium">{rank.team?.team_name}</TableCell>
                    <TableCell className="text-right font-semibold">
                      {rank.average.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setSelectedTeamRemarks(rank.teamId)}
                      >
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Remarks Dialog */}
        <Dialog open={!!selectedTeamRemarks} onOpenChange={(open) => !open && setSelectedTeamRemarks(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Adjudicator Remarks - {teams.find(t => t.id === selectedTeamRemarks)?.team_name}
              </DialogTitle>
              <DialogDescription>
                View all remarks from adjudicators for this team
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {adjudicators.map((adj, index) => {
                const teamScore = scores.find(
                  (s) => s.team_id === selectedTeamRemarks && s.adjudicator_id === adj.user_id
                );
                
                return (
                  <Card key={adj.id} className="border-border/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center justify-between">
                        <span>Adj. {index + 1}</span>
                        {teamScore && (
                          <Badge variant="outline">
                            Score: {teamScore.total_score}
                          </Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {teamScore?.notes ? (
                        <p className="text-sm whitespace-pre-wrap">{teamScore.notes}</p>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">
                          {teamScore ? "No remarks provided" : "Not yet scored"}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>

        {/* Detailed Scores */}
        {(isCreator || isAdjudicator) && (
          <Card className="shadow-lg border-border/50">
            <CardHeader>
              <CardTitle>Detailed Scores by Adjudicator</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full overflow-x-auto" style={{ gridTemplateColumns: `repeat(${adjudicators.length + 1}, minmax(100px, 1fr))` }}>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  {adjudicators.map((adj, index) => (
                    <TabsTrigger key={adj.id} value={adj.id}>
                      Adj. {index + 1}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    {adjudicators.map((adj, index) => {
                      const adjScores = scores.filter((s) => s.adjudicator_id === adj.user_id);
                      const completion = teams.length > 0 ? (adjScores.length / teams.length) * 100 : 0;

                      return (
                        <Card key={adj.id} className="border-border/50">
                          <CardContent className="pt-6">
                            <div className="space-y-2">
                              <p className="font-medium">Adj. {index + 1}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Progress</span>
                                <Badge variant={completion === 100 ? "default" : "secondary"}>
                                  {completion.toFixed(0)}%
                                </Badge>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div
                                  className="bg-primary h-2 rounded-full transition-all"
                                  style={{ width: `${completion}%` }}
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </TabsContent>

                {adjudicators.map((adj) => (
                  <TabsContent key={adj.id} value={adj.id}>
                    <div className="space-y-4">
                      {teams.map((team) => {
                        const teamScore = scores.find(
                          (s) => s.team_id === team.id && s.adjudicator_id === adj.user_id
                        );

                        return (
                          <Card key={team.id} className="border-border/50">
                            <CardContent className="pt-6">
                              <h3 className="font-semibold text-lg mb-4">{team.team_name}</h3>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    {judy.categories.map((cat) => (
                                       <TableHead key={cat.name} className="text-center">
                                         {cat.name} /{cat.maxScore}
                                       </TableHead>
                                    ))}
                                    <TableHead className="text-right">Total</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  <TableRow>
                                    {judy.categories.map((cat) => (
                                      <TableCell key={cat.name} className="text-center font-medium">
                                        {teamScore?.scores?.[cat.name] || "-"}
                                      </TableCell>
                                    ))}
                                    <TableCell className="text-right font-semibold text-lg">
                                      {teamScore?.total_score || "-"}
                                    </TableCell>
                                  </TableRow>
                                </TableBody>
                              </Table>
                              {teamScore?.notes && (
                                <div className="mt-4 pt-4 border-t border-border/50">
                                  <p className="text-sm font-medium text-muted-foreground mb-2">Remarks:</p>
                                  <p className="text-sm whitespace-pre-wrap">{teamScore.notes}</p>
                                </div>
                              )}
                              {!teamScore && (
                                <p className="text-sm text-muted-foreground mt-4">No score submitted yet</p>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Results;
