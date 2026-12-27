-- De tekst van een meerkoopactie ("1 + 1 gratis"), zodat de prijs klopt als je
-- het aantal op de lijst verandert. Leeg als de winkel zelf een actieprijs gaf.
-- Eerst uitvoeren, dan pas de app uitrollen: die schrijft deze kolom meteen.
ALTER TABLE public.grocery_items ADD COLUMN IF NOT EXISTS ah_bonus_mechanism TEXT;
