-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can view all teams" ON public.judy_teams;

-- Create restrictive policy allowing only creators and adjudicators to view teams
CREATE POLICY "Creators and adjudicators can view teams"
ON public.judy_teams FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.judies
    WHERE judies.id = judy_teams.judy_id
    AND (
      judies.creator_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.judy_adjudicators
        WHERE judy_adjudicators.judy_id = judy_teams.judy_id
        AND judy_adjudicators.user_id = auth.uid()
      )
    )
  )
);