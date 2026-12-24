-- De trechter in het beheerscherm: hoe ver komen de gebruikers die in de laatste
-- _dagen dagen begonnen, per bron. De bron komt uit ?bron=… in de link en staat in
-- de gebruikersgegevens (zie src/lib/herkomst.ts). Die kan de gebruiker zelf
-- wijzigen, dus alleen de verwachte vorm telt mee.
CREATE OR REPLACE FUNCTION public.admin_trechter(_dagen INTEGER DEFAULT 30)
RETURNS TABLE(bron TEXT, gestart BIGINT, account BIGINT, uitnodiging BIGINT, partner BIGINT, plus BIGINT)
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
    )
    SELECT n.herkomst, count(*),
           count(*) FILTER (WHERE n.heeft_account),
           count(*) FILTER (WHERE n.nodigde_uit),
           count(*) FILTER (WHERE n.heeft_partner),
           count(*) FILTER (WHERE n.nam_plus)
      FROM nieuw n
     GROUP BY n.herkomst
     ORDER BY count(*) DESC, n.herkomst;
END $$;

REVOKE ALL ON FUNCTION public.admin_trechter(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_trechter(INTEGER) TO authenticated;
