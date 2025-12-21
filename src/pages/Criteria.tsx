import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText } from "lucide-react";
import judyMascot from "@/assets/judy.png";
import { handleDatabaseError } from "@/lib/errorHandler";

interface Judy {
  id: string;
  title: string;
  criteria: string | null;
}

const Criteria = () => {
  const navigate = useNavigate();
  const { judyId } = useParams();
  const [judy, setJudy] = useState<Judy | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchJudy();
  }, [judyId]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
    }
  };

  const fetchJudy = async () => {
    try {
      const { data, error } = await supabase
        .from("judies")
        .select("id, title, criteria")
        .eq("id", judyId)
        .single();

      if (error) throw error;
      setJudy(data);
    } catch (error: any) {
      handleDatabaseError(error, "load criteria");
    } finally {
      setIsLoading(false);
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
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img src={judyMascot} alt="Judy" className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg shrink-0 object-cover" />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-display font-bold truncate">Adjudication Criteria</h1>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{judy.title}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-4xl">
        <Card className="shadow-lg border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Guidelines for Adjudicators
            </CardTitle>
            <CardDescription>
              Please review these guidelines carefully before scoring teams
            </CardDescription>
          </CardHeader>
          <CardContent>
            {judy.criteria ? (
              <div className="prose prose-sm sm:prose max-w-none">
                <div className="whitespace-pre-wrap text-foreground bg-muted/30 p-4 sm:p-6 rounded-lg border border-border/50">
                  {judy.criteria}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="mb-4 flex justify-center">
                  <div className="bg-muted p-4 rounded-full">
                    <FileText className="w-8 h-8 text-muted-foreground" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-2">No Criteria Set</h3>
                <p className="text-muted-foreground">
                  The creator has not provided specific adjudication criteria for this Judy.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Button
            onClick={() => navigate(`/judy/${judyId}`)}
            className="bg-gradient-primary hover:opacity-90 flex-1"
          >
            Go to Adjudication
          </Button>
          <Button
            onClick={() => navigate(`/judy/${judyId}/results`)}
            variant="outline"
            className="flex-1"
          >
            View Results
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Criteria;
