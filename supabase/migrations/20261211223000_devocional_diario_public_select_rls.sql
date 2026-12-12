-- Garante leitura pública (somente SELECT) em public.devocional_diario
-- para visitantes sem sessão (anon) e usuários autenticados (authenticated).
-- INSERT, UPDATE e DELETE permanecem restritos (apenas service_role via Edge Function).
-- Não remove as policies existentes da migration inicial.

ALTER TABLE public.devocional_diario ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.devocional_diario TO anon, authenticated;

DROP POLICY IF EXISTS "Public read daily devotionals (anon and authenticated)" ON public.devocional_diario;

CREATE POLICY "Public read daily devotionals (anon and authenticated)"
  ON public.devocional_diario
  FOR SELECT
  TO anon, authenticated
  USING (true);
