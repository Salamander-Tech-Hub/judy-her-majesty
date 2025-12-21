-- Add is_test column to judies table
ALTER TABLE public.judies 
ADD COLUMN is_test BOOLEAN NOT NULL DEFAULT false;

-- Add comment for documentation
COMMENT ON COLUMN public.judies.is_test IS 'If true, judy is only visible to creator and adjudicators. If false, visible to everyone.';