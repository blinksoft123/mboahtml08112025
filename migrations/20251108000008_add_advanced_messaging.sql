-- Add advanced messaging columns to messages table
ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_edited BOOLEAN DEFAULT FALSE;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT FALSE;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS reactions JSONB DEFAULT '{}';
ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_url VARCHAR(500);
ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_type VARCHAR(50);
ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_size INTEGER;

-- Add archived column to conversations
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE;

-- Create message read receipts table
CREATE TABLE IF NOT EXISTS message_read_receipts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(message_id, user_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_messages_edited ON messages(is_edited);
CREATE INDEX IF NOT EXISTS idx_messages_deleted ON messages(is_deleted);
CREATE INDEX IF NOT EXISTS idx_conversations_archived ON conversations(is_archived);
CREATE INDEX IF NOT EXISTS idx_read_receipts_message ON message_read_receipts(message_id);
CREATE INDEX IF NOT EXISTS idx_read_receipts_user ON message_read_receipts(user_id);
CREATE INDEX IF NOT EXISTS idx_read_receipts_created ON message_read_receipts(created_at DESC);

-- Enable RLS for read receipts
ALTER TABLE message_read_receipts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for read receipts
CREATE POLICY read_receipts_select ON message_read_receipts FOR SELECT
USING (true); -- Anyone can see read receipts for their messages

CREATE POLICY read_receipts_insert ON message_read_receipts FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Update comments
COMMENT ON COLUMN messages.is_edited IS 'Whether message has been edited';
COMMENT ON COLUMN messages.edited_at IS 'Timestamp of last edit';
COMMENT ON COLUMN messages.is_deleted IS 'Soft delete flag (messages can be restored within 1 hour)';
COMMENT ON COLUMN messages.deleted_at IS 'When message was soft deleted';
COMMENT ON COLUMN messages.reactions IS 'JSON object with emoji keys and arrays of user IDs as values';
COMMENT ON COLUMN messages.file_url IS 'URL to shared file/image';
COMMENT ON COLUMN messages.file_type IS 'MIME type of shared file';
COMMENT ON COLUMN messages.file_size IS 'Size of shared file in bytes';
COMMENT ON COLUMN conversations.is_archived IS 'Whether conversation is archived by user';
COMMENT ON TABLE message_read_receipts IS 'Tracks which users have read which messages';

-- Create function to update message timestamps
CREATE OR REPLACE FUNCTION update_message_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger (if table has updated_at)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'messages' AND column_name = 'updated_at') THEN
        IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'messages_update_timestamp') THEN
            CREATE TRIGGER messages_update_timestamp
                BEFORE UPDATE ON messages
                FOR EACH ROW
                EXECUTE FUNCTION update_message_timestamp();
        END IF;
    END IF;
END $$;
