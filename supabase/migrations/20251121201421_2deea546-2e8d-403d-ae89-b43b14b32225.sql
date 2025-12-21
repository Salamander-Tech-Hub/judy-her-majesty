-- Add criteria column to judies table
ALTER TABLE public.judies 
ADD COLUMN criteria TEXT;

-- Update existing judies with default empty criteria
UPDATE public.judies 
SET criteria = '' 
WHERE criteria IS NULL;