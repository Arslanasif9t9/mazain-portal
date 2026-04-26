
-- Add voucher number to fees
ALTER TABLE public.fees ADD COLUMN IF NOT EXISTS voucher_no TEXT;

-- Add email to students
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS email TEXT;

-- Permissions table
CREATE TABLE IF NOT EXISTS public.user_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  tab TEXT NOT NULL,
  can_read BOOLEAN NOT NULL DEFAULT true,
  can_write BOOLEAN NOT NULL DEFAULT false,
  can_update BOOLEAN NOT NULL DEFAULT false,
  can_delete BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, tab)
);

ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Master can manage permissions"
ON public.user_permissions FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'master'::app_role))
WITH CHECK (has_role(auth.uid(), 'master'::app_role));

CREATE POLICY "Users can view own permissions"
ON public.user_permissions FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE TRIGGER trg_user_permissions_updated
BEFORE UPDATE ON public.user_permissions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Helper function to read a permission
CREATE OR REPLACE FUNCTION public.get_user_permission(_user_id UUID, _tab TEXT)
RETURNS TABLE(can_read BOOLEAN, can_write BOOLEAN, can_update BOOLEAN, can_delete BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT can_read, can_write, can_update, can_delete
  FROM public.user_permissions
  WHERE user_id = _user_id AND tab = _tab
$$;
