-- Fix 1: Modify get_user_id_by_email to reduce information leakage
-- Instead of returning the actual UUID, return a boolean to check if user exists
-- This prevents enumeration of user IDs while still allowing the use case

-- Create a safer function that only checks existence
CREATE OR REPLACE FUNCTION public.user_exists_by_email(_email text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Validate email format
  IF _email IS NULL OR _email = '' OR _email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN FALSE;
  END IF;
  
  -- Return whether user exists (not the actual ID)
  RETURN EXISTS (
    SELECT 1
    FROM auth.users
    WHERE email = lower(trim(_email))
  );
END;
$function$;

-- Restrict new function to authenticated users only
REVOKE EXECUTE ON FUNCTION public.user_exists_by_email FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_exists_by_email TO authenticated;

-- Fix 2: Add CHECK constraints for team_name validation
-- Ensure team names are between 1-100 characters and contain only printable ASCII
ALTER TABLE public.judy_teams 
ADD CONSTRAINT team_name_length CHECK (LENGTH(team_name) BETWEEN 1 AND 100);

-- Disallow control characters (ASCII 0-31 and 127)
ALTER TABLE public.judy_teams
ADD CONSTRAINT team_name_no_control_chars CHECK (team_name !~ '[\x00-\x1F\x7F]');