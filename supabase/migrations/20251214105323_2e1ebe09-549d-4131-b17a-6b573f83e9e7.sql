-- Allow admins to view and update all posts (for now, public access for demo)
CREATE POLICY "Admin can view all posts"
ON public.posts
FOR SELECT
USING (true);

CREATE POLICY "Admin can update posts"
ON public.posts
FOR UPDATE
USING (true)
WITH CHECK (true);