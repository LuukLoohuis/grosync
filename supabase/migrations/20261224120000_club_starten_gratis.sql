-- Een Cart Club starten is voor iedereen gratis, ook zonder Plus en als gast.
-- Plus blijft over de AI-extra's en onbeperkt gebruik gaan.
DROP POLICY IF EXISTS "Plus start een Cart Club" ON public.shared_lists;
DROP POLICY IF EXISTS "Eigen Cart Club starten" ON public.shared_lists;
CREATE POLICY "Eigen Cart Club starten" ON public.shared_lists
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
