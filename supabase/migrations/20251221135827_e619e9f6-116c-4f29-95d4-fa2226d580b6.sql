-- Remove the is_test column from judies table

-- First, drop the existing RLS policy that uses is_test
DROP POLICY IF EXISTS "Users can view judies based on test status and role" ON public.judies;

-- Create new simplified RLS policy for viewing judies
CREATE POLICY "Users can view judies based on role" 
ON public.judies 
FOR SELECT 
TO authenticated
USING ((creator_id = auth.uid()) OR is_judy_adjudicator(auth.uid(), id));

-- Now remove the is_test column
ALTER TABLE public.judies DROP COLUMN is_test;