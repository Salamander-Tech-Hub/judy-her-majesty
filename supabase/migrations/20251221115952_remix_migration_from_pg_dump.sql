CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "plpgsql" WITH SCHEMA "pg_catalog";
CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";
BEGIN;

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: get_user_id_by_email(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_user_id_by_email(_email text) RETURNS uuid
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $_$
BEGIN
  -- Validate email format
  IF _email IS NULL OR _email = '' OR _email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN NULL;
  END IF;
  
  -- Return user_id for valid email
  RETURN (
    SELECT id
    FROM auth.users
    WHERE email = lower(trim(_email))
    LIMIT 1
  );
END;
$_$;


--
-- Name: is_judy_adjudicator(uuid, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.is_judy_adjudicator(_user_id uuid, _judy_id uuid) RETURNS boolean
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.judy_adjudicators
    WHERE judy_id = _judy_id
      AND user_id = _user_id
  )
$$;


--
-- Name: user_exists_by_email(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.user_exists_by_email(_email text) RETURNS boolean
    LANGUAGE plpgsql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $_$
BEGIN
  -- Validate email format
  IF _email IS NULL OR _email = '' OR _email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RETURN FALSE;
  END IF;
  
  -- Return whether user exists (not the actual ID)
  RETURN EXISTS (
    SELECT 1
    FROM auth.users
    WHERE email = lower(trim(_email))
  );
END;
$_$;


SET default_table_access_method = heap;

--
-- Name: judies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.judies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    creator_id uuid NOT NULL,
    title text NOT NULL,
    categories jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    locked boolean DEFAULT false NOT NULL,
    criteria text,
    is_test boolean DEFAULT false NOT NULL
);


--
-- Name: judy_adjudicators; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.judy_adjudicators (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    judy_id uuid NOT NULL,
    user_id uuid,
    email text NOT NULL,
    invited_at timestamp with time zone DEFAULT now() NOT NULL,
    status text DEFAULT 'accepted'::text NOT NULL,
    CONSTRAINT judy_adjudicators_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'accepted'::text, 'completed'::text])))
);


--
-- Name: judy_scores; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.judy_scores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    judy_id uuid NOT NULL,
    adjudicator_id uuid NOT NULL,
    team_id uuid NOT NULL,
    scores jsonb NOT NULL,
    total_score integer NOT NULL,
    notes text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: judy_teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.judy_teams (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    judy_id uuid NOT NULL,
    team_name text NOT NULL,
    team_number integer NOT NULL,
    CONSTRAINT team_name_length CHECK (((length(team_name) >= 1) AND (length(team_name) <= 100))),
    CONSTRAINT team_name_no_control_chars CHECK ((team_name !~ '[\x00-\x1F\x7F]'::text))
);


--
-- Name: judies judies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judies
    ADD CONSTRAINT judies_pkey PRIMARY KEY (id);


--
-- Name: judy_adjudicators judy_adjudicators_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_adjudicators
    ADD CONSTRAINT judy_adjudicators_pkey PRIMARY KEY (id);


--
-- Name: judy_scores judy_scores_adjudicator_id_team_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_scores
    ADD CONSTRAINT judy_scores_adjudicator_id_team_id_key UNIQUE (adjudicator_id, team_id);


--
-- Name: judy_scores judy_scores_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_scores
    ADD CONSTRAINT judy_scores_pkey PRIMARY KEY (id);


--
-- Name: judy_teams judy_teams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_teams
    ADD CONSTRAINT judy_teams_pkey PRIMARY KEY (id);


--
-- Name: idx_judy_adjudicators_judy_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_judy_adjudicators_judy_id ON public.judy_adjudicators USING btree (judy_id);


--
-- Name: idx_judy_adjudicators_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_judy_adjudicators_user_id ON public.judy_adjudicators USING btree (user_id);


--
-- Name: idx_judy_scores_adjudicator_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_judy_scores_adjudicator_id ON public.judy_scores USING btree (adjudicator_id);


--
-- Name: idx_judy_scores_judy_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_judy_scores_judy_id ON public.judy_scores USING btree (judy_id);


--
-- Name: idx_judy_scores_team_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_judy_scores_team_id ON public.judy_scores USING btree (team_id);


--
-- Name: idx_judy_teams_judy_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_judy_teams_judy_id ON public.judy_teams USING btree (judy_id);


--
-- Name: judies judies_creator_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judies
    ADD CONSTRAINT judies_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: judy_adjudicators judy_adjudicators_judy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_adjudicators
    ADD CONSTRAINT judy_adjudicators_judy_id_fkey FOREIGN KEY (judy_id) REFERENCES public.judies(id) ON DELETE CASCADE;


--
-- Name: judy_adjudicators judy_adjudicators_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_adjudicators
    ADD CONSTRAINT judy_adjudicators_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: judy_scores judy_scores_adjudicator_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_scores
    ADD CONSTRAINT judy_scores_adjudicator_id_fkey FOREIGN KEY (adjudicator_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: judy_scores judy_scores_judy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_scores
    ADD CONSTRAINT judy_scores_judy_id_fkey FOREIGN KEY (judy_id) REFERENCES public.judies(id) ON DELETE CASCADE;


--
-- Name: judy_scores judy_scores_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_scores
    ADD CONSTRAINT judy_scores_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.judy_teams(id) ON DELETE CASCADE;


--
-- Name: judy_teams judy_teams_judy_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.judy_teams
    ADD CONSTRAINT judy_teams_judy_id_fkey FOREIGN KEY (judy_id) REFERENCES public.judies(id) ON DELETE CASCADE;


--
-- Name: judy_scores Adjudicators can insert their own scores; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Adjudicators can insert their own scores" ON public.judy_scores FOR INSERT WITH CHECK (((adjudicator_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.judy_adjudicators
  WHERE ((judy_adjudicators.judy_id = judy_scores.judy_id) AND (judy_adjudicators.user_id = auth.uid())))) AND (NOT (EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_scores.judy_id) AND (judies.locked = true)))))));


--
-- Name: judy_scores Adjudicators can update their own scores; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Adjudicators can update their own scores" ON public.judy_scores FOR UPDATE USING (((adjudicator_id = auth.uid()) AND (NOT (EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_scores.judy_id) AND (judies.locked = true)))))));


--
-- Name: judy_adjudicators Adjudicators can update their own status; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Adjudicators can update their own status" ON public.judy_adjudicators FOR UPDATE USING (((user_id = auth.uid()) OR ((user_id IS NULL) AND (email = COALESCE((auth.jwt() ->> 'email'::text), ''::text)))));


--
-- Name: judy_adjudicators Creators and adjudicators can view adjudicators; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators and adjudicators can view adjudicators" ON public.judy_adjudicators FOR SELECT USING (((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_adjudicators.judy_id) AND (judies.creator_id = auth.uid())))) OR (user_id = auth.uid()) OR public.is_judy_adjudicator(auth.uid(), judy_id)));


--
-- Name: judy_scores Creators and adjudicators can view scores; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators and adjudicators can view scores" ON public.judy_scores FOR SELECT USING (((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_scores.judy_id) AND (judies.creator_id = auth.uid())))) OR (EXISTS ( SELECT 1
   FROM public.judy_adjudicators
  WHERE ((judy_adjudicators.judy_id = judy_scores.judy_id) AND (judy_adjudicators.user_id = auth.uid()))))));


--
-- Name: judy_teams Creators and adjudicators can view teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators and adjudicators can view teams" ON public.judy_teams FOR SELECT USING (((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_teams.judy_id) AND (judies.creator_id = auth.uid())))) OR public.is_judy_adjudicator(auth.uid(), judy_id)));


--
-- Name: judy_adjudicators Creators can delete adjudicators; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators can delete adjudicators" ON public.judy_adjudicators FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_adjudicators.judy_id) AND (judies.creator_id = auth.uid())))));


--
-- Name: judy_teams Creators can delete teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators can delete teams" ON public.judy_teams FOR DELETE USING ((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_teams.judy_id) AND (judies.creator_id = auth.uid())))));


--
-- Name: judies Creators can delete their judies; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators can delete their judies" ON public.judies FOR DELETE USING ((auth.uid() = creator_id));


--
-- Name: judy_adjudicators Creators can insert adjudicators; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators can insert adjudicators" ON public.judy_adjudicators FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_adjudicators.judy_id) AND (judies.creator_id = auth.uid())))));


--
-- Name: judy_teams Creators can insert teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators can insert teams" ON public.judy_teams FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_teams.judy_id) AND (judies.creator_id = auth.uid())))));


--
-- Name: judy_teams Creators can update teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators can update teams" ON public.judy_teams FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM public.judies
  WHERE ((judies.id = judy_teams.judy_id) AND (judies.creator_id = auth.uid())))));


--
-- Name: judies Creators can update their judies; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Creators can update their judies" ON public.judies FOR UPDATE USING ((auth.uid() = creator_id));


--
-- Name: judies Users can create judies; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can create judies" ON public.judies FOR INSERT WITH CHECK ((auth.uid() = creator_id));


--
-- Name: judies Users can view judies based on test status and role; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can view judies based on test status and role" ON public.judies FOR SELECT TO authenticated USING (((is_test = false) OR (creator_id = auth.uid()) OR public.is_judy_adjudicator(auth.uid(), id)));


--
-- Name: judies; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.judies ENABLE ROW LEVEL SECURITY;

--
-- Name: judy_adjudicators; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.judy_adjudicators ENABLE ROW LEVEL SECURITY;

--
-- Name: judy_scores; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.judy_scores ENABLE ROW LEVEL SECURITY;

--
-- Name: judy_teams; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.judy_teams ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--




COMMIT;