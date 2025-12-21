-- Create a function to get user_id from email
CREATE OR REPLACE FUNCTION public.get_user_id_by_email(_email text)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id
  FROM auth.users
  WHERE email = _email
  LIMIT 1
$$;

-- Update default status for judy_adjudicators to 'accepted'
ALTER TABLE public.judy_adjudicators 
ALTER COLUMN status SET DEFAULT 'accepted';