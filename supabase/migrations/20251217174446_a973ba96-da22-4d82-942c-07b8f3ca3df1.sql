-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can view all judies" ON public.judies;

-- Create a more restrictive policy that respects test campaign privacy
-- Non-test judies: visible to all authenticated users (transparency philosophy)
-- Test judies: visible only to creator and adjudicators
CREATE POLICY "Users can view judies based on test status and role"
ON public.judies
FOR SELECT
TO authenticated
USING (
  -- Non-test judies are visible to all authenticated users
  (is_test = false)
  OR
  -- Test judies only visible to creator
  (creator_id = auth.uid())
  OR
  -- Test judies visible to adjudicators (using security definer function to avoid recursion)
  (is_judy_adjudicator(auth.uid(), id))
);