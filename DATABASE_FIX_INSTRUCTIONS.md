# Database Fix Instructions

Your application is missing required database tables. Follow these steps to fix it:

## Step 1: Run the Complete Database Setup Script

1. **Open Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Select your project

2. **Open SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Run the Setup Script**
   - Open the file: `COMPLETE_DATABASE_SETUP.sql`
   - Copy the entire contents
   - Paste into the SQL Editor
   - Click "Run" or press `Ctrl+Enter`

4. **Verify Success**
   - You should see a success message with table counts
   - Check the "Table Editor" to confirm all tables exist:
     - branches
     - profiles
     - members
     - visitors
     - attendance (singular, not plural)
     - giving
     - events
     - event_registrations
     - prayer_requests

## Step 2: Refresh Your Application

1. **Close all browser tabs** with your application
2. **Restart your development server** if it's running:
   ```bash
   # Stop the server (Ctrl+C)
   # Start it again
   npm run dev
   ```
3. **Open the application in a new browser tab**

## Common Issues

### Issue: "Table already exists" errors
- This is normal and safe to ignore
- The script uses `CREATE TABLE IF NOT EXISTS` so it won't overwrite existing tables

### Issue: Still seeing table not found errors
1. Go to Supabase Dashboard → Settings → API
2. Look for "Schema Cache" and click "Refresh"
3. Wait a few seconds and refresh your application

### Issue: Permission denied errors
- Make sure you're using the correct Supabase keys in your `.env.local` file
- Check that RLS policies were created (the script does this automatically)

## What This Script Does

1. ✅ Creates all necessary tables with correct column names
2. ✅ Sets up proper indexes for performance
3. ✅ Enables Row Level Security (RLS)
4. ✅ Creates permissive RLS policies for development
5. ✅ Sets up triggers for automatic timestamp updates
6. ✅ Creates a default branch
7. ✅ Adds a trigger to auto-create profiles when users sign up

## Next Steps

After running the script:
- Test attendance recording
- Test member management
- Test visitor check-in
- All features should now work properly

## Need Help?

If you continue to see errors after following these steps:
1. Check the browser console for specific error messages
2. Check Supabase logs in the Dashboard → Logs
3. Verify your environment variables are correct
