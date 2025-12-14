-- Drop existing table if it exists
DROP TABLE IF EXISTS public.posts CASCADE;

-- Drop existing storage policies
DROP POLICY IF EXISTS "Anyone can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view images" ON storage.objects;

-- Create posts table for anonymous submissions
CREATE TABLE public.posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- Public can view approved posts only
CREATE POLICY "Anyone can view approved posts"
ON public.posts
FOR SELECT
USING (status = 'approved');

-- Anyone can insert posts (anonymous submissions)
CREATE POLICY "Anyone can submit posts"
ON public.posts
FOR INSERT
WITH CHECK (true);

-- Admin can view all posts
CREATE POLICY "Admin can view all posts"
ON public.posts
FOR SELECT
USING (true);

-- Admin can update posts
CREATE POLICY "Admin can update posts"
ON public.posts
FOR UPDATE
USING (true)
WITH CHECK (true);

-- Create storage bucket for post-images if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('post-images', 'post-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to upload images
CREATE POLICY "Anyone can upload images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'post-images');

-- Allow anyone to view images
CREATE POLICY "Anyone can view images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'post-images');

-- Enable realtime for posts
ALTER PUBLICATION supabase_realtime ADD TABLE public.posts;
