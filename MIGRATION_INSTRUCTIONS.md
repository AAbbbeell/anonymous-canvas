# Database Migration Instructions

## Student Registration Feature

This document explains how to set up the database for the student registration feature.

## Migration File

A new migration file has been created at:
`supabase/migrations/20251215000000_create_students_table.sql`

This migration creates a `students` table to store student registration information.

## How to Apply the Migration

You have two options to apply this migration:

### Option 1: Using Supabase Dashboard (Recommended if you don't have CLI)

1. Go to your Supabase project dashboard at https://supabase.com/dashboard
2. Navigate to the **SQL Editor** section
3. Click on **New Query**
4. Copy and paste the contents of `supabase/migrations/20251215000000_create_students_table.sql`
5. Click **Run** to execute the migration

### Option 2: Using Supabase CLI (If installed)

If you have the Supabase CLI installed:

```bash
# Make sure you're in the project directory
cd c:\Users\PC\Documents\anonymous-canvas

# Link your project (first time only)
supabase link --project-ref your-project-ref

# Apply the migration
supabase db push
```

## What the Migration Does

The migration creates a `students` table with the following columns:

- `id` (UUID, Primary Key) - Unique identifier for each student
- `full_name` (TEXT) - Student's full name
- `email` (TEXT, UNIQUE) - Student's email address
- `phone` (TEXT) - Student's phone number
- `program` (TEXT) - Student's program/major
- `year_of_study` (TEXT) - Student's year of study
- `student_id` (TEXT, UNIQUE) - Student's ID number
- `created_at` (TIMESTAMP) - Registration timestamp

## Security

The table includes Row Level Security (RLS) policies:
- Anyone can insert (sign up)
- The table is secure with proper policies

## Verification

After applying the migration, verify it worked by:

1. Go to your Supabase Dashboard
2. Navigate to **Table Editor**
3. You should see a new `students` table
4. Try submitting the sign-up form in your app

## Features

The sign-up page now:
- ✅ Collects student information (name, email, phone, student ID, program, year)
- ✅ Saves data to the Supabase `students` table
- ✅ Validates unique email and student ID
- ✅ Shows success/error messages using toast notifications
- ✅ Redirects to home page after successful registration
- ✅ Has a beautiful, animated UI with gradient backgrounds

## Troubleshooting

If you encounter issues:

1. **"Relation 'students' does not exist"**: The migration hasn't been applied yet. Follow the steps above.
2. **"Duplicate key value"**: Email or student ID already exists in the database.
3. **Connection issues**: Check your `.env` file has correct Supabase URL and API key.
