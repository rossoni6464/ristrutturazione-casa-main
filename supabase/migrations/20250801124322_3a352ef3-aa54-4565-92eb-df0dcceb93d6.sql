-- Fix function search path security issue
DROP TRIGGER IF EXISTS update_gasto_updated_at ON public.gasto;
DROP FUNCTION IF EXISTS public.update_gasto_updated_at() CASCADE;

CREATE OR REPLACE FUNCTION public.update_gasto_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recreate the trigger
CREATE TRIGGER update_gasto_updated_at
BEFORE UPDATE ON public.gasto
FOR EACH ROW
EXECUTE FUNCTION public.update_gasto_updated_at();