-- Add input validation to get_user_id_by_email function
CREATE OR REPLACE FUNCTION public.get_user_id_by_email(_email text)
RETURNS uuid
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Validate email format
  IF _email IS NULL OR _email = '' OR _email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN NULL;
  END IF;
  
  -- Return user_id for valid email
  RETURN (
    SELECT id
    FROM auth.users
    WHERE email = lower(trim(_email))
    LIMIT 1
  );
END;
$$;