-- Give Craig admin/moderator access.
-- Paste this into the Supabase SQL Editor and click Run.
-- The account must already exist under Authentication > Users.

DO $$
DECLARE
  target_user_id UUID;
BEGIN
  SELECT id INTO target_user_id
  FROM auth.users
  WHERE lower(email) = lower('craig@AIGoesToCollege.com')
  LIMIT 1;

  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'No Supabase user found for craig@AIGoesToCollege.com. Create the account first, then run this again.';
  END IF;

  DELETE FROM public.user_roles
  WHERE user_id = target_user_id;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (target_user_id, 'moderator');
END $$;
