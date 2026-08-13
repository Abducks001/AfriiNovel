-- Supabase Storage Policies for 'novel-covers' and 'publisher-avatars' buckets
-- Run these in the Supabase SQL editor for your project.

-- Allow uploads by authenticated users only when server enforces ownership via Function
-- The recommended approach: keep buckets private and use a server-side service role to upload.

-- Example RLS policy to allow read for public objects in 'novel-covers' if you choose to make public
-- ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Policy to allow read only for public files (metadata-based). Adjust as needed.
-- INSERT/DELETE should be restricted; do uploads/deletes from server using service role key.

-- Note: Supabase Storage policies operate on "storage.objects" and rely on metadata.
-- Recommended: set bucket to private and manage access via signed URLs and server-side checks.

-- For guidance, in SQL editor run: select * from storage.buckets;

-- Example policy to allow reads only to public objects (when metadata->>'public' = 'true')
-- CREATE POLICY "public_read" ON storage.objects FOR SELECT USING ((metadata->>'public') = 'true');

-- Strong recommendation: Do not expose service_role keys to clients.
