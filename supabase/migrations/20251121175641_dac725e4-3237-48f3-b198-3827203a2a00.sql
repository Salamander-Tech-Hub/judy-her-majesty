-- Add DELETE policy for judy_adjudicators table
-- Allow creators to remove adjudicators from their judies
CREATE POLICY "Creators can delete adjudicators"
ON public.judy_adjudicators
FOR DELETE
USING (
  EXISTS (
    SELECT 1
    FROM public.judies
    WHERE judies.id = judy_adjudicators.judy_id
      AND judies.creator_id = auth.uid()
  )
);