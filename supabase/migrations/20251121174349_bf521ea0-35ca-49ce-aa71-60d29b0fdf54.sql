-- Allow invited adjudicators to see and claim their invitations using email

-- Update SELECT policy on judy_adjudicators to also allow access by email
DROP POLICY IF EXISTS "Users can view adjudicators for their judies" ON public.judy_adjudicators;

CREATE POLICY "Users can view adjudicators for their judies"
ON public.judy_adjudicators
FOR SELECT
USING (
  -- Original creator access
  EXISTS (
    SELECT 1
    FROM judies
    WHERE judies.id = judy_adjudicators.judy_id
      AND judies.creator_id = auth.uid()
  )
  OR
  -- Original adjudicator access by user_id
  user_id = auth.uid()
  OR
  -- New: invited adjudicator can see their own row by email before user_id is set
  email = COALESCE((auth.jwt() ->> 'email')::text, '')
);

-- Update UPDATE policy on judy_adjudicators to allow invited adjudicator to claim invitation
DROP POLICY IF EXISTS "Adjudicators can update their own status" ON public.judy_adjudicators;

CREATE POLICY "Adjudicators can update their own status"
ON public.judy_adjudicators
FOR UPDATE
USING (
  -- Existing behavior: adjudicator with matching user_id can update
  user_id = auth.uid()
  OR
  -- New: invited adjudicator can perform an update on their own row
  -- when user_id is still NULL, matching by email
  (user_id IS NULL AND email = COALESCE((auth.jwt() ->> 'email')::text, ''))
);
