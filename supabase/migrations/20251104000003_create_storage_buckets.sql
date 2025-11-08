-- Create Storage Buckets for Images

-- Create avatars bucket for profile pictures
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Create ads-images bucket for ad photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ads-images',
  'ads-images',
  true,
  5242880, -- 5MB per image
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies for avatars bucket

-- Allow users to upload their own avatars
CREATE POLICY "Users can upload their own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to update their own avatars
CREATE POLICY "Users can update their own avatar"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own avatars
CREATE POLICY "Users can delete their own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow everyone to view avatars (public bucket)
CREATE POLICY "Anyone can view avatars"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Storage Policies for ads-images bucket

-- Allow users to upload images for their ads
CREATE POLICY "Users can upload ad images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'ads-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to update their ad images
CREATE POLICY "Users can update their ad images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'ads-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their ad images
CREATE POLICY "Users can delete their ad images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'ads-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow everyone to view ad images (public bucket)
CREATE POLICY "Anyone can view ad images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'ads-images');
