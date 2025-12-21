-- Drop the old overly permissive SELECT policies
DROP POLICY IF EXISTS "Authenticated users can view all scores" ON public.judy_scores;
DROP POLICY IF EXISTS "Authenticated users can view all adjudicators" ON public.judy_adjudicators;