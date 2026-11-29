-- Migration 0007: Ensure public.custom_requests table and RLS policies exist
CREATE TABLE IF NOT EXISTS public.custom_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_number TEXT NOT NULL UNIQUE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    product_type TEXT NOT NULL,
    description TEXT NOT NULL,
    reference_images JSONB NOT NULL DEFAULT '[]'::jsonb,
    budget_range TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'quoted', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled')
    ),
    admin_notes TEXT,
    quotation_amount NUMERIC(10, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS set_custom_requests_updated_at ON public.custom_requests;
CREATE TRIGGER set_custom_requests_updated_at
    BEFORE UPDATE ON public.custom_requests
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

ALTER TABLE public.custom_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can insert custom requests" ON public.custom_requests;
CREATE POLICY "Public can insert custom requests"
    ON public.custom_requests FOR INSERT
    WITH CHECK (true);

DROP POLICY IF EXISTS "Customers can view own custom requests" ON public.custom_requests;
CREATE POLICY "Customers can view own custom requests"
    ON public.custom_requests FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins have full access to custom requests" ON public.custom_requests;
CREATE POLICY "Admins have full access to custom requests"
    ON public.custom_requests FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());
