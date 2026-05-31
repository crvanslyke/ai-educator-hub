-- Core database setup for AI Learning Activity Repository.
-- Paste this whole file into the Supabase SQL Editor and click Run.
-- This creates the tables the app needs for profiles, approvals, activities,
-- and activity file uploads. It intentionally does not set up custom email.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  CREATE TYPE public.app_role AS ENUM (
    'pending_approval',
    'verified_educator',
    'moderator',
    'rejected'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.activity_status AS ENUM (
    'pending',
    'published',
    'rejected'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  institution TEXT NOT NULL,
  academic_role TEXT NOT NULL,
  profile_url TEXT,
  grad_student_justification TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL DEFAULT 'pending_approval',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE TABLE IF NOT EXISTS public.activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  authors_affiliation TEXT NOT NULL,
  subject_area TEXT NOT NULL,
  course_name_level TEXT,
  grade_level TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  category TEXT[] NOT NULL DEFAULT '{}',
  brief_description TEXT NOT NULL,
  learning_objectives TEXT NOT NULL,
  ai_tools TEXT[] NOT NULL DEFAULT '{}',
  detailed_instructions TEXT NOT NULL,
  materials_needed TEXT NOT NULL,
  assessment_methods TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  status public.activity_status NOT NULL DEFAULT 'pending',
  submitter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  file_urls TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY
    CASE role
      WHEN 'moderator' THEN 1
      WHEN 'verified_educator' THEN 2
      WHEN 'pending_approval' THEN 3
      WHEN 'rejected' THEN 4
    END
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_roles_updated_at ON public.user_roles;
CREATE TRIGGER update_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_activities_updated_at ON public.activities;
CREATE TRIGGER update_activities_updated_at
  BEFORE UPDATE ON public.activities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Moderators can view all profiles" ON public.profiles;
CREATE POLICY "Moderators can view all profiles" ON public.profiles
  FOR SELECT USING (public.has_role(auth.uid(), 'moderator'));

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own role" ON public.user_roles;
CREATE POLICY "Users can view own role" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Moderators can view all roles" ON public.user_roles;
CREATE POLICY "Moderators can view all roles" ON public.user_roles
  FOR SELECT USING (public.has_role(auth.uid(), 'moderator'));

DROP POLICY IF EXISTS "Moderators can insert roles" ON public.user_roles;
CREATE POLICY "Moderators can insert roles" ON public.user_roles
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'moderator'));

DROP POLICY IF EXISTS "Moderators can update roles" ON public.user_roles;
CREATE POLICY "Moderators can update roles" ON public.user_roles
  FOR UPDATE USING (public.has_role(auth.uid(), 'moderator'));

DROP POLICY IF EXISTS "Moderators can delete roles" ON public.user_roles;
CREATE POLICY "Moderators can delete roles" ON public.user_roles
  FOR DELETE USING (public.has_role(auth.uid(), 'moderator'));

DROP POLICY IF EXISTS "Users can insert own pending role" ON public.user_roles;
CREATE POLICY "Users can insert own pending role" ON public.user_roles
  FOR INSERT WITH CHECK (auth.uid() = user_id AND role = 'pending_approval');

DROP POLICY IF EXISTS "Verified users can view published activities" ON public.activities;
CREATE POLICY "Verified users can view published activities" ON public.activities
  FOR SELECT USING (
    status = 'published' AND (
      public.has_role(auth.uid(), 'verified_educator') OR
      public.has_role(auth.uid(), 'moderator')
    )
  );

DROP POLICY IF EXISTS "Moderators can view all activities" ON public.activities;
CREATE POLICY "Moderators can view all activities" ON public.activities
  FOR SELECT USING (public.has_role(auth.uid(), 'moderator'));

DROP POLICY IF EXISTS "Verified users can submit activities" ON public.activities;
CREATE POLICY "Verified users can submit activities" ON public.activities
  FOR INSERT WITH CHECK (
    auth.uid() = submitter_id AND (
      public.has_role(auth.uid(), 'verified_educator') OR
      public.has_role(auth.uid(), 'moderator')
    )
  );

DROP POLICY IF EXISTS "Moderators can update activities" ON public.activities;
CREATE POLICY "Moderators can update activities" ON public.activities
  FOR UPDATE USING (public.has_role(auth.uid(), 'moderator'));

INSERT INTO storage.buckets (id, name, public)
VALUES ('activity-files', 'activity-files', true)
ON CONFLICT (id) DO UPDATE SET public = excluded.public;

DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
CREATE POLICY "Authenticated users can upload files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'activity-files' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Anyone can view activity files" ON storage.objects;
CREATE POLICY "Anyone can view activity files" ON storage.objects
  FOR SELECT USING (bucket_id = 'activity-files');

DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;
CREATE POLICY "Users can delete own files" ON storage.objects
  FOR DELETE USING (bucket_id = 'activity-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE INDEX IF NOT EXISTS idx_activities_status ON public.activities(status);
CREATE INDEX IF NOT EXISTS idx_activities_subject_area ON public.activities(subject_area);
CREATE INDEX IF NOT EXISTS idx_activities_difficulty ON public.activities(difficulty);
CREATE INDEX IF NOT EXISTS idx_activities_ai_tools ON public.activities USING GIN(ai_tools);
CREATE INDEX IF NOT EXISTS idx_activities_tags ON public.activities USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_activities_category ON public.activities USING GIN(category);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);
