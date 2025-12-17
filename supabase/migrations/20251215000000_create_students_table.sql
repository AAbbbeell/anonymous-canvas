-- Create students table for sign up information
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  program TEXT NOT NULL,
  year_of_study TEXT NOT NULL,
  student_id TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Anyone can insert students (sign up)
CREATE POLICY "Anyone can sign up"
ON public.students
FOR INSERT
WITH CHECK (true);

-- Enable realtime for students
ALTER PUBLICATION supabase_realtime ADD TABLE public.students;
