# Complete Database Setup Guide

## Current Situation
Your database is empty - no tables exist yet. We need to create them first before Prisma can work.

---

## Step 1: Create Database Tables (DO THIS FIRST!)

### Go to Supabase Dashboard
1. Open: https://supabase.com/dashboard
2. Select your project: **xcbrpksietgrzlkmhgut**
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**

### Run the Setup Script
1. Open the file: `setup-prisma-schema.sql` in your editor
2. **Copy ALL the content** (it's a long script - 400+ lines)
3. Paste it into the Supabase SQL Editor
4. Click **Run** button (or press F5)
5. Wait for completion (should take 5-10 seconds)

### What to Expect
✅ **Success message**: "Success. No rows returned"
✅ **Last result**: Shows table structure with columns and data types

❌ **If you get errors**: Copy the error message and share it

---

## Step 2: Verify Tables Were Created

In the same SQL Editor, run this query:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see these tables:
- attendances
- branches
- communication_recipients
- communications
- events
- follow_ups
- givings
- households
- member_intake_submissions
- member_intake_tokens
- members
- users

---

## Step 3: Sync Prisma with Database

After tables are created, run these commands in your terminal:

```bash
# Navigate to project folder
cd "C:\Users\hp\Desktop\Developments\Kadosh Royal Ecclesia\kre-church-platform"

# Pull database schema to Prisma
npx prisma db pull

# Generate Prisma Client
npx prisma generate

# (Optional) Open Prisma Studio to view data
npx prisma studio
```

---

## Step 4: Verify Everything Works

Run this to validate your setup:

```bash
npx prisma validate
```

Should show: ✅ "The schema at prisma\schema.prisma is valid 🚀"

---

## Troubleshooting

### "Can't reach database server"
- Check your internet connection
- Verify Supabase project is not paused
- Make sure DATABASE_URL in .env is correct

### "Relation already exists"
- Tables were already created
- Skip Step 1 and go to Step 2

### "Permission denied"
- Make sure you're using the correct Supabase credentials
- Check that SUPABASE_SERVICE_ROLE_KEY is set

---

## What This Setup Does

1. **Creates all tables** matching your Prisma schema
2. **Uses TEXT IDs** with cuid() format (not UUID)
3. **Sets up foreign keys** between all tables
4. **Creates indexes** for better performance
5. **Enables RLS** for security
6. **Inserts default branch** so you can start testing

---

## Next Steps After Setup

Once the database is set up, you can:
- ✅ Run your Next.js app: `npm run dev`
- ✅ Create users through signup
- ✅ Use Prisma Studio to manage data
- ✅ Run migrations when you change the schema

---

## Quick Reference

### Supabase Dashboard
- **URL**: https://supabase.com/dashboard
- **Project**: xcbrpksietgrzlkmhgut
- **SQL Editor**: Where you run the setup script

### Key Files
- `setup-prisma-schema.sql` - Database setup script
- `.env` - Contains DATABASE_URL
- `prisma/schema.prisma` - Your data model

### Key Commands
```bash
npx prisma db pull       # Pull schema from database
npx prisma generate      # Generate Prisma Client
npx prisma studio        # Visual database editor
npx prisma db push       # Push schema changes to DB
npx prisma validate      # Validate schema file
```

---

## Status Checklist

- [ ] SQL script run in Supabase SQL Editor
- [ ] Tables verified in database
- [ ] `npx prisma db pull` completed
- [ ] `npx prisma generate` completed
- [ ] `npx prisma validate` shows success

Once all checked, your database is ready! ✅
