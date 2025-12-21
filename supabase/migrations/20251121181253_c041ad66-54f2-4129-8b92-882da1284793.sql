-- Update RLS policies to allow all authenticated users to view judies and related data

-- Drop existing restrictive SELECT policy on judies
DROP POLICY IF EXISTS "Users can view judies they created or are adjudicating" ON public.judies;

-- Create new open SELECT policy for judies
CREATE POLICY "Authenticated users can view all judies"
ON public.judies
FOR SELECT
TO authenticated
USING (true);

-- Drop existing restrictive SELECT policy on judy_teams
DROP POLICY IF EXISTS "Users can view teams for their judies" ON public.judy_teams;

-- Create new open SELECT policy for judy_teams
CREATE POLICY "Authenticated users can view all teams"
ON public.judy_teams
FOR SELECT
TO authenticated
USING (true);

-- Drop existing restrictive SELECT policy on judy_scores
DROP POLICY IF EXISTS "Users can view scores for their judies" ON public.judy_scores;

-- Create new open SELECT policy for judy_scores
CREATE POLICY "Authenticated users can view all scores"
ON public.judy_scores
FOR SELECT
TO authenticated
USING (true);

-- Drop existing restrictive SELECT policy on judy_adjudicators
DROP POLICY IF EXISTS "Users can view adjudicators for their judies" ON public.judy_adjudicators;

-- Create new open SELECT policy for judy_adjudicators
CREATE POLICY "Authenticated users can view all adjudicators"
ON public.judy_adjudicators
FOR SELECT
TO authenticated
USING (true);