-- Tikken op de startknop en mislukte starts per bron, naast het bezoek. Zo is te zien of
-- bezoekers niet tikken, of wel tikken en dan vastlopen (botcheck, verbinding).
ALTER TABLE public.bezoek_per_dag
  ADD COLUMN IF NOT EXISTS tik INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS mislukt INTEGER NOT NULL DEFAULT 0;

-- Weg met de versie zonder _wat, anders weet de API niet welke van de twee bedoeld is.
DROP FUNCTION IF EXISTS public.tel_bezoek(TEXT);
CREATE OR REPLACE FUNCTION public.tel_bezoek(_bron TEXT DEFAULT NULL, _wat TEXT DEFAULT 'bezoek')
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _naam TEXT := CASE WHEN _bron ~ '^[a-z0-9_-]{1,30}$' THEN _bron ELSE 'onbekend' END;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.bezoek_per_dag z WHERE z.dag = current_date AND z.bron = _naam)
     AND (SELECT count(*) FROM public.bezoek_per_dag z WHERE z.dag = current_date) >= 50 THEN
    _naam := 'onbekend';
  END IF;
  INSERT INTO public.bezoek_per_dag AS z (dag, bron, aantal, tik, mislukt)
  VALUES (current_date, _naam, (_wat = 'bezoek')::int, (_wat = 'tik')::int, (_wat = 'mislukt')::int)
  ON CONFLICT (dag, bron) DO UPDATE
    SET aantal = z.aantal + excluded.aantal, tik = z.tik + excluded.tik, mislukt = z.mislukt + excluded.mislukt;
END $$;

REVOKE ALL ON FUNCTION public.tel_bezoek(TEXT, TEXT) FROM PUBLIC, authenticated;
GRANT EXECUTE ON FUNCTION public.tel_bezoek(TEXT, TEXT) TO anon;

-- De trechter krijgt beide kolommen erbij. Een extra kolom kan niet met CREATE OR REPLACE.
DROP FUNCTION IF EXISTS public.admin_trechter(INTEGER);
CREATE FUNCTION public.admin_trechter(_dagen INTEGER DEFAULT 30)
RETURNS TABLE(bron TEXT, bezoek BIGINT, tik BIGINT, mislukt BIGINT, gestart BIGINT, account BIGINT, uitnodiging BIGINT, partner BIGINT, plus BIGINT)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'Geen toegang'; END IF;
  RETURN QUERY
    WITH nieuw AS (
      SELECT
        CASE
          WHEN au.raw_user_meta_data->>'bron' ~ '^[a-z0-9_-]{1,30}$' THEN au.raw_user_meta_data->>'bron'
          WHEN EXISTS (SELECT 1 FROM public.shared_list_members m WHERE m.member_id = au.id AND m.owner_id <> au.id) THEN 'via uitnodiging'
          ELSE 'onbekend'
        END AS herkomst,
        au.email IS NOT NULL AS heeft_account,
        EXISTS (SELECT 1 FROM public.shared_lists s WHERE s.user_id = au.id) AS nodigde_uit,
        EXISTS (SELECT 1 FROM public.shared_list_members m WHERE m.owner_id = au.id AND m.member_id <> au.id) AS heeft_partner,
        EXISTS (SELECT 1 FROM public.plus_members p WHERE p.user_id = au.id AND p.source = 'stripe') AS nam_plus
      FROM auth.users au
      WHERE au.created_at > now() - make_interval(days => _dagen)
    ), begonnen AS (
      SELECT n.herkomst, count(*) AS n_gestart,
             count(*) FILTER (WHERE n.heeft_account) AS n_account,
             count(*) FILTER (WHERE n.nodigde_uit) AS n_uitnodiging,
             count(*) FILTER (WHERE n.heeft_partner) AS n_partner,
             count(*) FILTER (WHERE n.nam_plus) AS n_plus
        FROM nieuw n
       GROUP BY n.herkomst
    ), bezocht AS (
      SELECT z.bron AS herkomst, sum(z.aantal) AS n_bezoek, sum(z.tik) AS n_tik, sum(z.mislukt) AS n_mislukt
        FROM public.bezoek_per_dag z
       WHERE z.dag > current_date - _dagen
       GROUP BY z.bron
    )
    SELECT coalesce(g.herkomst, v.herkomst), coalesce(v.n_bezoek, 0),
           coalesce(v.n_tik, 0), coalesce(v.n_mislukt, 0),
           coalesce(g.n_gestart, 0), coalesce(g.n_account, 0), coalesce(g.n_uitnodiging, 0),
           coalesce(g.n_partner, 0), coalesce(g.n_plus, 0)
      FROM begonnen g
      FULL JOIN bezocht v ON v.herkomst = g.herkomst
     ORDER BY 2 DESC, 5 DESC, 1;
END $$;

REVOKE ALL ON FUNCTION public.admin_trechter(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_trechter(INTEGER) TO authenticated;
