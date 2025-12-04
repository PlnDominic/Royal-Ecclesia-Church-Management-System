# Supabase Setup Guide for Kadosh Royal Ecclesia

## 🚀 Complete Supabase Integration

This guide will help you set up Supabase for authentication, database, and forgot password functionality for your church platform.

## ✨ What Supabase Provides

- **Built-in Authentication**: Email/password, Google OAuth, magic links
- **Automatic Password Reset**: No custom email setup needed
- **Real-time Database**: PostgreSQL with real-time subscriptions
- **Row Level Security**: Built-in security policies
- **Edge Functions**: Serverless functions for custom logic
- **Storage**: File uploads and management

## 📋 Prerequisites

1. **Supabase Account**: Free tier available at [supabase.com](https://supabase.com)
2. **Node.js**: Version 16 or higher
3. **npm/pnpm**: Package manager

## 🔧 Setup Steps

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `kadosh-royal-ecclesia` (or your preferred name)
   - **Database Password**: Choose a strong password
   - **Region**: Select closest to your users
5. Click "Create new project"
6. Wait for project setup (2-3 minutes)

### 2. Get Project Credentials

1. In your project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://abcdefghijklmnop.supabase.co`)
   - **anon public** key
   - **service_role** key (keep this secret!)

### 3. Environment Variables

Create a `.env.local` file in your project root:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key-here"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"

# Next.js Configuration
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Install Dependencies

```bash
npm install @supabase/supabase-js
npm install @supabase/auth-helpers-nextjs
npm install @supabase/auth-helpers-react
```

### 5. Database Schema Setup

#### Option A: Using Supabase Dashboard (Recommended)

1. Go to **Table Editor** in your Supabase dashboard
2. Create the following tables:

**Users Table (extends Supabase auth.users)**
```sql
-- This extends the default auth.users table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  first_name text,
  last_name text,
  role text default 'MEMBER',
  branch_id uuid references branches(id),
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Create policies
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);
```

**Branches Table**
```sql
create table public.branches (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Insert default branch
insert into public.branches (name, address) 
values ('Main Branch', 'Main Church Address');
```

**Other Tables** (attendance, events, giving, etc.)
```sql
-- Add your other tables as needed
-- They should reference the profiles table for user relationships
```

#### Option B: Using SQL Editor

1. Go to **SQL Editor** in your Supabase dashboard
2. Run the complete schema script (see `database-schema.sql` file)

### 6. Authentication Setup

#### Email Templates (Optional)

1. Go to **Authentication** → **Email Templates**
2. Customize the following templates:
   - **Confirm signup**: Welcome message for new users
   - **Reset password**: Password reset instructions
   - **Magic link**: Magic link authentication

#### Google OAuth (Optional)

1. Go to **Authentication** → **Providers**
2. Enable **Google**
3. Add your Google OAuth credentials:
   - **Client ID**: From Google Cloud Console
   - **Client Secret**: From Google Cloud Console
4. Add authorized redirect URLs:
   - `https://your-project.supabase.co/auth/v1/callback`

### 7. Row Level Security (RLS)

Enable RLS on all tables and create appropriate policies:

```sql
-- Example: Users can only see their own data
create policy "Users can view own data" on profiles
  for select using (auth.uid() = id);

-- Example: Users can update their own profile
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- Example: Admins can view all data
create policy "Admins can view all data" on profiles
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );
```

## 🎯 How It Works Now

### 1. User Registration
- User fills signup form
- Supabase creates account and sends confirmation email
- User confirms email to activate account

### 2. User Login
- User enters credentials
- Supabase validates and creates session
- User is redirected to dashboard

### 3. Password Reset
- User clicks "Forgot Password"
- Supabase sends reset email automatically
- User clicks email link and sets new password
- No custom email setup needed!

### 4. Google OAuth
- User clicks "Continue with Google"
- Supabase handles OAuth flow
- User is authenticated and redirected

## 🔒 Security Features

- **Row Level Security**: Database-level access control
- **JWT Tokens**: Secure authentication tokens
- **Email Verification**: Required for new accounts
- **Password Policies**: Configurable strength requirements
- **Rate Limiting**: Built-in protection against abuse

## 🧪 Testing

### Test the Flow:
1. Start your development server: `npm run dev`
2. Visit `/login` and try signup
3. Check your email for confirmation
4. Try logging in
5. Test forgot password flow
6. Verify Google OAuth (if configured)

### Check Supabase Dashboard:
- **Authentication** → **Users**: See registered users
- **Logs**: Monitor authentication attempts
- **Database**: Verify data is being stored

## 🚨 Troubleshooting

### Common Issues:

1. **Environment Variables Not Loading**:
   - Restart your development server
   - Check `.env.local` file location
   - Verify variable names match exactly

2. **Authentication Errors**:
   - Check Supabase project status
   - Verify API keys are correct
   - Check browser console for errors

3. **Database Connection Issues**:
   - Verify project is not paused
   - Check RLS policies
   - Verify table structure

4. **Email Not Sending**:
   - Check Supabase project status
   - Verify email templates are configured
   - Check spam folder

## 📞 Support

- **Supabase Documentation**: [docs.supabase.com](https://docs.supabase.com)
- **Supabase Discord**: [discord.supabase.com](https://discord.supabase.com)
- **GitHub Issues**: [github.com/supabase/supabase](https://github.com/supabase/supabase)

## 🎉 Success!

Once configured, you'll have:
- ✅ Professional authentication system
- ✅ Automatic password reset functionality
- ✅ Secure database with RLS
- ✅ Real-time capabilities
- ✅ Scalable infrastructure
- ✅ No custom email setup needed!

---

**Blessings from the Kadosh Royal Ecclesia Development Team** 🙏

