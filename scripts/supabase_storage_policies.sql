-- Run in the Supabase SQL editor. The application uses its server-only service
-- role for storage mutations; browser clients must never upload or delete files.
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "novel_covers_browser_writes" ON storage.objects;
DROP POLICY IF EXISTS "publisher_avatars_browser_writes" ON storage.objects;
DROP POLICY IF EXISTS "novel_covers_browser_reads" ON storage.objects;
DROP POLICY IF EXISTS "publisher_avatars_browser_reads" ON storage.objects;

CREATE POLICY "novel_covers_browser_writes" ON storage.objects
	FOR ALL TO anon, authenticated
	USING (false) WITH CHECK (false);

CREATE POLICY "publisher_avatars_browser_writes" ON storage.objects
	FOR ALL TO anon, authenticated
	USING (false) WITH CHECK (false);

-- Public URL reads remain available for the two public media buckets. If the
-- buckets are made private, replace these with signed-URL policies/routes.
CREATE POLICY "novel_covers_browser_reads" ON storage.objects
	FOR SELECT TO anon, authenticated USING (bucket_id = 'novel-covers');

CREATE POLICY "publisher_avatars_browser_reads" ON storage.objects
	FOR SELECT TO anon, authenticated USING (bucket_id = 'publisher-avatars');
