import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, LogOut, Users, FileText, BookOpen, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import judyMascot from "@/assets/judy.png";
import { handleDatabaseError } from "@/lib/errorHandler";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import GuideContent from "@/components/GuideContent";

interface Judy {
  id: string;
  title: string;
  created_at: string;
  locked: boolean;
  categories: any;
  creator_id: string;
}

interface JudyWithAdjudicators extends Judy {
  adjudicatorIds: string[];
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [judies, setJudies] = useState<JudyWithAdjudicators[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    await checkAuth();
    await fetchJudies();
  };

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/auth");
      return;
    }
    
    setUser(session.user);
    
    // Link user to any pending adjudicator invitations
    await linkAdjudicatorInvitations(session.user);
  };

  const linkAdjudicatorInvitations = async (user: any) => {
    try {
      // Find any adjudicator invitations with matching email but no user_id
      const { data: pendingInvitations, error: fetchError } = await supabase
        .from("judy_adjudicators")
        .select("id, judy_id")
        .eq("email", user.email)
        .is("user_id", null);

      if (fetchError) {
        if (import.meta.env.DEV) {
          console.error("Error fetching pending invitations:", fetchError);
        }
        throw fetchError;
      }

      if (pendingInvitations && pendingInvitations.length > 0) {
        // Update all matching invitations with the user's ID
        const { error: updateError } = await supabase
          .from("judy_adjudicators")
          .update({ user_id: user.id })
          .eq("email", user.email)
          .is("user_id", null);

        if (updateError) {
          if (import.meta.env.DEV) {
            console.error("Error updating invitations:", updateError);
          }
          throw updateError;
        }

        toast.success(`Linked to ${pendingInvitations.length} adjudication invitation(s)`);
        
        // Refresh judies list to show newly accessible campaigns
        await fetchJudies();
      }
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error("Error linking adjudicator invitations:", error);
      }
    }
  };

  const fetchJudies = async () => {
    try {
      // SECURITY NOTE: RLS policy allows all authenticated users to view all judies.
      // This is an intentional design decision for transparency in hackathon adjudication.
      // Sensitive data (teams, scores, adjudicators) is protected by restrictive RLS policies.
      const { data, error } = await supabase
        .from("judies")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // UX FILTERING: Fetch adjudicators to filter dashboard display.
      // This is for user experience only - security is enforced by RLS on related tables.
      const judiesWithAdjudicators: JudyWithAdjudicators[] = await Promise.all(
        (data || []).map(async (judy) => {
          const { data: adjData } = await supabase
            .from("judy_adjudicators")
            .select("user_id")
            .eq("judy_id", judy.id)
            .not("user_id", "is", null);
          
          return {
            ...judy,
            adjudicatorIds: (adjData || []).map(adj => adj.user_id).filter(Boolean) as string[]
          };
        })
      );
      
      // UX ONLY: Filter dashboard to show only judies the user is involved with.
      // Direct database queries can still access all judies - this is intentional.
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      const filteredJudies = judiesWithAdjudicators.filter((judy) => {
        if (currentUser) {
          const isCreator = judy.creator_id === currentUser.id;
          const isAdjudicator = judy.adjudicatorIds.includes(currentUser.id);
          return isCreator || isAdjudicator;
        }
        return false;
      });
      
      setJudies(filteredJudies);
    } catch (error: any) {
      handleDatabaseError(error, "load Judies");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
          <div 
            className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:opacity-80 transition-opacity min-w-0 flex-1"
            onClick={() => navigate("/dashboard")}
          >
            <img src={judyMascot} alt="Judy" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg shrink-0 object-cover" />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-display font-bold">Judy, Her Majesty</h1>
              {user && (
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{user.email}</p>
              )}
            </div>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="gap-1 sm:gap-2 shrink-0 text-xs sm:text-sm px-2 sm:px-4">
            <LogOut className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold mb-1 sm:mb-2">All Judies</h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              View all hackathon adjudication campaigns
            </p>
          </div>
          <Button
            onClick={() => navigate("/create-judy")}
            className="bg-gradient-primary hover:opacity-90 gap-2 shadow-lg w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            Create New Judy
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : judies.length === 0 ? (
          <Card className="border-dashed border-2 shadow-lg">
            <CardContent className="py-12 text-center">
              <div className="mb-4 flex justify-center">
                <div className="bg-muted p-4 rounded-full">
                  <FileText className="w-8 h-8 text-muted-foreground" />
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-2">No Judies Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first Judy to start adjudicating hackathon teams
              </p>
              <Button
                onClick={() => navigate("/create-judy")}
                className="bg-gradient-primary hover:opacity-90 gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Your First Judy
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {judies.map((judy) => {
              const isCreator = user && judy.creator_id === user.id;
              const isAdjudicator = user && judy.adjudicatorIds.includes(user.id);
              const canViewCriteria = isCreator || isAdjudicator;
              
              return (
                <Card
                  key={judy.id}
                  className="hover:shadow-lg transition-all group border-border/50"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {judy.title}
                        </CardTitle>
                        <CardDescription className="mt-2">
                          Created {new Date(judy.created_at).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col gap-1 items-end shrink-0">
                        <Badge
                          variant={judy.locked ? "secondary" : "default"}
                        >
                          {judy.locked ? "Locked" : "Active"}
                        </Badge>
                        {isCreator && (
                          <Badge variant="outline" className="text-xs">
                            Creator
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{judy.categories?.length || 0} categories</span>
                        </div>
                      </div>
                        <div className="grid grid-cols-2 gap-2">
                        {canViewCriteria ? (
                          <>
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/judy/${judy.id}/criteria`);
                              }}
                              variant="outline"
                              className="gap-2 h-10"
                            >
                              <BookOpen className="w-4 h-4" />
                              Criteria
                            </Button>
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/judy/${judy.id}/results`);
                              }}
                              variant="default"
                              className="gap-2 h-10"
                            >
                              Explore
                            </Button>
                          </>
                        ) : (
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/judy/${judy.id}/results`);
                            }}
                            variant="default"
                            className="gap-2 h-10 col-span-2"
                          >
                            Explore
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Guide Section */}
        <Collapsible open={isGuideOpen} onOpenChange={setIsGuideOpen} className="mt-8">
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full gap-2 mb-4">
              <HelpCircle className="w-4 h-4" />
              Platform Guide
              {isGuideOpen ? <ChevronUp className="w-4 h-4 ml-auto" /> : <ChevronDown className="w-4 h-4 ml-auto" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <Card className="border-border/50">
              <CardContent className="pt-6">
                <GuideContent showCTA={false} />
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>
      </main>
    </div>
  );
};

export default Dashboard;
