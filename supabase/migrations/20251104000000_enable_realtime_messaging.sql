-- Enable Realtime for messaging tables
-- This migration enables real-time subscriptions for conversations and messages

-- Enable Realtime for conversations table
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;

-- Enable Realtime for messages table
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Create a function to get unread message count
CREATE OR REPLACE FUNCTION get_unread_messages_count(user_uuid UUID)
RETURNS INTEGER AS $$
  SELECT COUNT(DISTINCT m.id)::INTEGER
  FROM public.messages m
  INNER JOIN public.conversations c ON m.conversation_id = c.id
  WHERE (c.buyer_id = user_uuid OR c.seller_id = user_uuid)
    AND m.sender_id != user_uuid
    AND m.is_read = FALSE;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Create a function to mark messages as read
CREATE OR REPLACE FUNCTION mark_conversation_messages_read(
  conversation_uuid UUID,
  user_uuid UUID
)
RETURNS VOID AS $$
  UPDATE public.messages
  SET is_read = TRUE
  WHERE conversation_id = conversation_uuid
    AND sender_id != user_uuid
    AND is_read = FALSE;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Create a function to get user conversations with last message
CREATE OR REPLACE FUNCTION get_user_conversations(user_uuid UUID)
RETURNS TABLE (
  conversation_id UUID,
  ad_id UUID,
  ad_title TEXT,
  ad_image TEXT,
  other_user_id UUID,
  other_user_name TEXT,
  other_user_avatar TEXT,
  last_message TEXT,
  last_message_time TIMESTAMPTZ,
  unread_count INTEGER,
  is_buyer BOOLEAN
) AS $$
  SELECT 
    c.id as conversation_id,
    c.ad_id,
    a.title as ad_title,
    CASE WHEN a.images IS NOT NULL AND array_length(a.images, 1) > 0 
         THEN a.images[1] 
         ELSE NULL 
    END as ad_image,
    CASE 
      WHEN c.buyer_id = user_uuid THEN c.seller_id
      ELSE c.buyer_id
    END as other_user_id,
    CASE 
      WHEN c.buyer_id = user_uuid THEN p_seller.full_name
      ELSE p_buyer.full_name
    END as other_user_name,
    CASE 
      WHEN c.buyer_id = user_uuid THEN p_seller.avatar_url
      ELSE p_buyer.avatar_url
    END as other_user_avatar,
    (
      SELECT m.content 
      FROM public.messages m 
      WHERE m.conversation_id = c.id 
      ORDER BY m.created_at DESC 
      LIMIT 1
    ) as last_message,
    c.last_message_at as last_message_time,
    (
      SELECT COUNT(*)::INTEGER
      FROM public.messages m
      WHERE m.conversation_id = c.id
        AND m.sender_id != user_uuid
        AND m.is_read = FALSE
    ) as unread_count,
    (c.buyer_id = user_uuid) as is_buyer
  FROM public.conversations c
  INNER JOIN public.ads a ON c.ad_id = a.id
  INNER JOIN public.profiles p_buyer ON c.buyer_id = p_buyer.id
  INNER JOIN public.profiles p_seller ON c.seller_id = p_seller.id
  WHERE c.buyer_id = user_uuid OR c.seller_id = user_uuid
  ORDER BY c.last_message_at DESC;
$$ LANGUAGE SQL SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_unread_messages_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION mark_conversation_messages_read(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_user_conversations(UUID) TO authenticated;
