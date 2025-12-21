-- Drop the existing problematic policy
DROP POLICY IF EXISTS "Users can view judies they created or are adjudicating" ON public.judies;

-- Create a security definer function to check if user is an adjudicator
CREATE OR REPLACE FUNCTION public.is_judy_adjudicator(_user_id uuid, _judy_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.judy_adjudicators
    WHERE judy_id = _judy_id
      AND user_id = _user_id
  )
$$;

-- Recreate the policy using the security definer function
CREATE POLICY "Users can view judies they created or are adjudicating"
ON public.judies FOR SELECT
USING (
  auth.uid() = creator_id 
  OR public.is_judy_adjudicator(auth.uid(), id)
);