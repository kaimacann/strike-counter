-- Create or adapt scoreboard tables for the server-side Terra Auth session.
CREATE TABLE IF NOT EXISTS public.scoreboards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  title text NOT NULL DEFAULT 'Bridgette’s Strikes',
  pitchers jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT scoreboards_title_length CHECK (length(title) BETWEEN 1 AND 100),
  CONSTRAINT scoreboards_pitchers_array CHECK (jsonb_typeof(pitchers) = 'array')
);
CREATE INDEX IF NOT EXISTS scoreboards_owner_updated_idx ON public.scoreboards (owner_id, updated_at DESC);
CREATE TABLE IF NOT EXISTS public.scoreboard_shares (
  scoreboard_id uuid NOT NULL REFERENCES public.scoreboards(id) ON DELETE CASCADE,
  strikee_email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (scoreboard_id, strikee_email),
  CONSTRAINT scoreboard_shares_email_normalized CHECK (strikee_email = lower(btrim(strikee_email))),
  CONSTRAINT scoreboard_shares_email_not_empty CHECK (length(strikee_email) BETWEEN 3 AND 320)
);
CREATE INDEX IF NOT EXISTS scoreboard_shares_recipient_email_idx ON public.scoreboard_shares (strikee_email);
ALTER TABLE public.scoreboards ALTER COLUMN owner_id DROP DEFAULT;
DROP POLICY IF EXISTS scoreboards_read_owner_or_strikee ON public.scoreboards;
DROP POLICY IF EXISTS scoreboards_create_for_self ON public.scoreboards;
DROP POLICY IF EXISTS scoreboards_update_owner_or_strikee ON public.scoreboards;
DROP POLICY IF EXISTS scoreboard_shares_read_owner_or_strikee ON public.scoreboard_shares;
DROP POLICY IF EXISTS scoreboard_shares_create_by_owner ON public.scoreboard_shares;
DROP POLICY IF EXISTS scoreboard_shares_delete_by_owner ON public.scoreboard_shares;
ALTER TABLE public.scoreboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scoreboard_shares ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.scoreboards, public.scoreboard_shares FROM PUBLIC;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON public.scoreboards, public.scoreboard_shares FROM authenticated;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON public.scoreboards, public.scoreboard_shares FROM anon;
  END IF;
END $$;
DROP FUNCTION IF EXISTS public.is_scoreboard_strikee(uuid);
