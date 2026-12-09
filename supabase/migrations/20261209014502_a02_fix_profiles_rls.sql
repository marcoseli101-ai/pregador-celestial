-- A-02: garante que a política permissiva de leitura de perfis não exista.
--
-- Contexto: a migration 20260417001614 criou a policy
-- "Authenticated can view basic profile info" (USING (true)) sobre
-- public.profiles, expondo o e-mail de todos os usuários a qualquer conta
-- autenticada. A migration 20260417001821 já a removeu sete minutos depois;
-- esta migration reaplica a remoção de forma idempotente, para o caso de o
-- histórico de migrations aplicado em produção ter divergido daquele do
-- repositório.
--
-- O ranking continua funcionando pelas RPCs get_reading_ranking e
-- get_quiz_ranking (retornam só name e avatar_url). O painel de admin
-- (src/pages/Admin.tsx) continua lendo e-mails pela policy
-- "Admins can view all profiles" (has_role admin), que já existe desde a
-- migration 20260215210645 e é recriada abaixo caso esteja ausente.

DROP POLICY IF EXISTS "Authenticated can view basic profile info" ON public.profiles;

-- Garante a policy de admin (não recria se já existir).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'Admins can view all profiles'
  ) THEN
    CREATE POLICY "Admins can view all profiles"
    ON public.profiles FOR SELECT
    USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END
$$;
