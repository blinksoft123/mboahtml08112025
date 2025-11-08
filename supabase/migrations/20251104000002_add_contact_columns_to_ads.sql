-- Add contact columns to ads table
-- These columns allow users to specify different contact info per ad

ALTER TABLE public.ads
ADD COLUMN contact_phone TEXT,
ADD COLUMN contact_whatsapp TEXT;

-- Add comment
COMMENT ON COLUMN public.ads.contact_phone IS 'Phone number for this specific ad';
COMMENT ON COLUMN public.ads.contact_whatsapp IS 'WhatsApp number for this specific ad';
