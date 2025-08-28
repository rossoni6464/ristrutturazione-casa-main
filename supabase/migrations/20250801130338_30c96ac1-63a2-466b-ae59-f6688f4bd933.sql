-- Add file_path column to gasto table for file attachments
ALTER TABLE public.gasto 
ADD COLUMN file_path TEXT;

-- Create storage bucket for gasto files if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('gasto-files', 'gasto-files', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for gasto files
CREATE POLICY "Users can view gasto files" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'gasto-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload gasto files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'gasto-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update gasto files" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'gasto-files' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete gasto files" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'gasto-files' AND auth.uid()::text = (storage.foldername(name))[1]);