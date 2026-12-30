-- RestroCash Complete Schema, RLS, Indexes & Seed Reference
-- Applied live to Supabase project: cghmfuzxmkrsstxlgjod (ap-south-1)
-- Note: For fresh deployments, apply the tables, RLS policies, and seed data from the RestroCash app setup.
-- Optional trigger for automatic profile creation on auth.users signup (run in Supabase SQL Editor if needed):
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
CREATE INDEX IF NOT EXISTS idx_table_reservations_table ON public.table_reservations(table_id);
