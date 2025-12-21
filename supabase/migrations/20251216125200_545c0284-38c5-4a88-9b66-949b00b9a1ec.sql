-- Fix judy_adjudicators RLS: Only allow creators and the adjudicators themselves to view records
DROP POLICY IF EXISTS "Users can view adjudicators for judies they can access" ON public.judy_adjudicators;
DROP POLICY IF EXISTS "Adjudicators can see their own invitations" ON public.judy_adjudicators;

-- New restrictive SELECT policy: Only creators and the adjudicators themselves can view
CREATE POLICY "Creators and adjudicators can view adjudicators"
ON public.judy_adjudicators
FOR SELECT
USING (
  -- User is the creator of this judy
  EXISTS (
    SELECT 1 FROM public.judies
    WHERE judies.id = judy_adjudicators.judy_id
    AND judies.creator_id = auth.uid()
  )
  OR
  -- User is this adjudicator (by user_id or email match)
  (judy_adjudicators.user_id = auth.uid())
  OR
  -- User is an adjudicator on this same judy (to see fellow adjudicators)
  EXISTS (
    SELECT 1 FROM public.judy_adjudicators AS ja
    WHERE ja.judy_id = judy_adjudicators.judy_id
    AND ja.user_id = auth.uid()
  )
);

-- Fix judy_scores RLS: Only allow creators and adjudicators of that specific judy
DROP POLICY IF EXISTS "Users can view scores for judies they can access" ON public.judy_scores;

-- New restrictive SELECT policy for scores
CREATE POLICY "Creators and adjudicators can view scores"
ON public.judy_scores
FOR SELECT
USING (
  -- User is the creator of this judy
  EXISTS (
    SELECT 1 FROM public.judies
    WHERE judies.id = judy_scores.judy_id
    AND judies.creator_id = auth.uid()
  )
  OR
  -- User is an adjudicator on this judy
  EXISTS (
    SELECT 1 FROM public.judy_adjudicators
    WHERE judy_adjudicators.judy_id = judy_scores.judy_id
    AND judy_adjudicators.user_id = auth.uid()
  )
);