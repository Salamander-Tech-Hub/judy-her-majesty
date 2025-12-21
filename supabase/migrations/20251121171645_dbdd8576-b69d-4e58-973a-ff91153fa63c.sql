-- Create judies table
CREATE TABLE public.judies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  categories JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  locked BOOLEAN DEFAULT false NOT NULL
);

-- Create judy_adjudicators table
CREATE TABLE public.judy_adjudicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judy_id UUID REFERENCES public.judies(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  invited_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'accepted', 'completed'))
);

-- Create judy_teams table
CREATE TABLE public.judy_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judy_id UUID REFERENCES public.judies(id) ON DELETE CASCADE NOT NULL,
  team_name TEXT NOT NULL,
  team_number INTEGER NOT NULL
);

-- Create judy_scores table
CREATE TABLE public.judy_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judy_id UUID REFERENCES public.judies(id) ON DELETE CASCADE NOT NULL,
  adjudicator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES public.judy_teams(id) ON DELETE CASCADE NOT NULL,
  scores JSONB NOT NULL,
  total_score INTEGER NOT NULL,
  notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(adjudicator_id, team_id)
);

-- Add indexes for better performance
CREATE INDEX idx_judy_adjudicators_judy_id ON public.judy_adjudicators(judy_id);
CREATE INDEX idx_judy_adjudicators_user_id ON public.judy_adjudicators(user_id);
CREATE INDEX idx_judy_teams_judy_id ON public.judy_teams(judy_id);
CREATE INDEX idx_judy_scores_judy_id ON public.judy_scores(judy_id);
CREATE INDEX idx_judy_scores_adjudicator_id ON public.judy_scores(adjudicator_id);
CREATE INDEX idx_judy_scores_team_id ON public.judy_scores(team_id);

-- Enable RLS on all tables
ALTER TABLE public.judies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.judy_adjudicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.judy_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.judy_scores ENABLE ROW LEVEL SECURITY;

-- RLS Policies for judies table
CREATE POLICY "Users can view judies they created or are adjudicating"
ON public.judies FOR SELECT
USING (
  auth.uid() = creator_id 
  OR EXISTS (
    SELECT 1 FROM public.judy_adjudicators 
    WHERE judy_adjudicators.judy_id = judies.id 
    AND judy_adjudicators.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create judies"
ON public.judies FOR INSERT
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their judies"
ON public.judies FOR UPDATE
USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their judies"
ON public.judies FOR DELETE
USING (auth.uid() = creator_id);

-- RLS Policies for judy_adjudicators table
CREATE POLICY "Users can view adjudicators for their judies"
ON public.judy_adjudicators FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_adjudicators.judy_id 
    AND judies.creator_id = auth.uid()
  )
  OR user_id = auth.uid()
);

CREATE POLICY "Creators can insert adjudicators"
ON public.judy_adjudicators FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_adjudicators.judy_id 
    AND judies.creator_id = auth.uid()
  )
);

CREATE POLICY "Adjudicators can update their own status"
ON public.judy_adjudicators FOR UPDATE
USING (user_id = auth.uid());

-- RLS Policies for judy_teams table
CREATE POLICY "Users can view teams for their judies"
ON public.judy_teams FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_teams.judy_id 
    AND (
      judies.creator_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.judy_adjudicators 
        WHERE judy_adjudicators.judy_id = judy_teams.judy_id 
        AND judy_adjudicators.user_id = auth.uid()
      )
    )
  )
);

CREATE POLICY "Creators can insert teams"
ON public.judy_teams FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_teams.judy_id 
    AND judies.creator_id = auth.uid()
  )
);

CREATE POLICY "Creators can update teams"
ON public.judy_teams FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_teams.judy_id 
    AND judies.creator_id = auth.uid()
  )
);

CREATE POLICY "Creators can delete teams"
ON public.judy_teams FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_teams.judy_id 
    AND judies.creator_id = auth.uid()
  )
);

-- RLS Policies for judy_scores table
CREATE POLICY "Users can view scores for their judies"
ON public.judy_scores FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_scores.judy_id 
    AND (
      judies.creator_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.judy_adjudicators 
        WHERE judy_adjudicators.judy_id = judy_scores.judy_id 
        AND judy_adjudicators.user_id = auth.uid()
      )
    )
  )
);

CREATE POLICY "Adjudicators can insert their own scores"
ON public.judy_scores FOR INSERT
WITH CHECK (
  adjudicator_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.judy_adjudicators 
    WHERE judy_adjudicators.judy_id = judy_scores.judy_id 
    AND judy_adjudicators.user_id = auth.uid()
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_scores.judy_id 
    AND judies.locked = true
  )
);

CREATE POLICY "Adjudicators can update their own scores"
ON public.judy_scores FOR UPDATE
USING (
  adjudicator_id = auth.uid()
  AND NOT EXISTS (
    SELECT 1 FROM public.judies 
    WHERE judies.id = judy_scores.judy_id 
    AND judies.locked = true
  )
);