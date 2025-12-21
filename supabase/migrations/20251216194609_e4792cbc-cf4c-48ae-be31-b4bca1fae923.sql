-- Revoke public access to get_user_id_by_email function
REVOKE EXECUTE ON FUNCTION public.get_user_id_by_email FROM PUBLIC;

-- Grant access only to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_id_by_email TO authenticated;