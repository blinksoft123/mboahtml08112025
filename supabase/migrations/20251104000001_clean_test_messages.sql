-- Clean all test messages and conversations
-- Run this migration to reset messaging data

-- Delete all messages
DELETE FROM public.messages;

-- Delete all conversations
DELETE FROM public.conversations;
