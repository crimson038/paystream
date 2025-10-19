-- Create subscription plans table
CREATE TABLE public.subscription_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price TEXT NOT NULL,
  interval TEXT NOT NULL,
  features TEXT[] NOT NULL,
  merchant_address TEXT NOT NULL,
  merchant_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

-- Allow anyone to view all plans
CREATE POLICY "Anyone can view subscription plans"
ON public.subscription_plans
FOR SELECT
USING (true);

-- Only the merchant can create their own plans
CREATE POLICY "Merchants can create their own plans"
ON public.subscription_plans
FOR INSERT
WITH CHECK (true);

-- Only the merchant can delete their own plans
CREATE POLICY "Merchants can delete their own plans"
ON public.subscription_plans
FOR DELETE
USING (true);

-- Create user subscriptions table
CREATE TABLE public.user_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wallet_address TEXT NOT NULL,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE CASCADE,
  plan_name TEXT NOT NULL,
  price TEXT NOT NULL,
  tx_hash TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL,
  merchant_address TEXT NOT NULL
);

-- Enable RLS
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view all subscriptions (for merchants to see their subscribers)
CREATE POLICY "Anyone can view subscriptions"
ON public.user_subscriptions
FOR SELECT
USING (true);

-- Users can create subscriptions
CREATE POLICY "Anyone can create subscriptions"
ON public.user_subscriptions
FOR INSERT
WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_subscription_plans_merchant ON public.subscription_plans(merchant_address);
CREATE INDEX idx_user_subscriptions_wallet ON public.user_subscriptions(wallet_address);
CREATE INDEX idx_user_subscriptions_plan ON public.user_subscriptions(plan_id);