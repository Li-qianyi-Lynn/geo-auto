-- GEO Dashboard Database Schema
-- Run this in your Supabase SQL Editor

-- ─── User Profiles ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id           uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name text,
    company      text,
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now()
);

-- ─── Encrypted API Keys ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_api_keys (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider   text NOT NULL,  -- 'anthropic' | 'openai' | 'google' | 'perplexity'
    key_enc    text NOT NULL,  -- AES-GCM encrypted, base64
    key_hint   text,           -- last 4 chars for display
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, provider)
);

-- ─── Analyses ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.analyses (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    url          text NOT NULL,
    skill        text NOT NULL,
    status       text NOT NULL DEFAULT 'pending',  -- pending|running|completed|failed
    progress     int NOT NULL DEFAULT 0,
    result       jsonb,
    error_msg    text,
    started_at   timestamptz,
    completed_at timestamptz,
    created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS analyses_user_id_idx ON public.analyses(user_id);
CREATE INDEX IF NOT EXISTS analyses_status_idx  ON public.analyses(status);
CREATE INDEX IF NOT EXISTS analyses_created_idx ON public.analyses(created_at DESC);

-- ─── Monitors (Scheduled Reports) ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.monitors (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    url               text NOT NULL,
    skill             text NOT NULL DEFAULT 'geo-audit',
    email             text NOT NULL,
    interval_days     int  NOT NULL DEFAULT 14,
    enabled           bool NOT NULL DEFAULT true,
    next_run_at       timestamptz,
    last_run_at       timestamptz,
    last_analysis_id  uuid,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS monitors_user_id_idx   ON public.monitors(user_id);
CREATE INDEX IF NOT EXISTS monitors_next_run_idx  ON public.monitors(next_run_at) WHERE enabled = true;

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE public.user_profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_api_keys  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monitors       ENABLE ROW LEVEL SECURITY;

-- User profiles: own row only
CREATE POLICY "users_own_profile" ON public.user_profiles
    FOR ALL USING (auth.uid() = id);

-- API keys: own rows only
CREATE POLICY "users_own_api_keys" ON public.user_api_keys
    FOR ALL USING (auth.uid() = user_id);

-- Analyses: own rows only
CREATE POLICY "users_own_analyses" ON public.analyses
    FOR ALL USING (auth.uid() = user_id);

-- Monitors: own rows only
CREATE POLICY "users_own_monitors" ON public.monitors
    FOR ALL USING (auth.uid() = user_id);

-- ─── Auto-create profile on signup ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.user_profiles (id)
    VALUES (new.id)
    ON CONFLICT (id) DO NOTHING;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
