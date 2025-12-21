-- Drop the problematic policy on judy_adjudicators that self-references
DROP POLICY IF EXISTS "Creators and adjudicators can view adjudicators" ON public.judy_adjudicators;

-- Create new policy without self-reference (use direct user_id check or creator check)
CREATE POLICY "Creators and adjudicators can view adjudicators"
ON public.judy_adjudicators FOR SELECT
USING (
  -- Creator of the judy can see all adjudicators
  EXISTS (
    SELECT 1 FROM public.judies
    WHERE judies.id = judy_adjudicators.judy_id
    AND judies.creator_id = auth.uid()
  )
  -- Or the user is this specific adjudicator
  OR user_id = auth.uid()
  -- Or user is an adjudicator of this judy (using security definer function)
  OR public.is_judy_adjudicator(auth.uid(), judy_adjudicators.judy_id)
);

-- Update judy_teams policy to use security definer function
DROP POLICY IF EXISTS "Creators and adjudicators can view teams" ON public.judy_teams;

CREATE POLICY "Creators and adjudicators can view teams"
ON public.judy_teams FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.judies
    WHERE judies.id = judy_teams.judy_id
    AND judies.creator_id = auth.uid()
  )
  OR public.is_judy_adjudicator(auth.uid(), judy_teams.judy_id)
);