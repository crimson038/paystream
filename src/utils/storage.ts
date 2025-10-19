import { supabase } from '@/integrations/supabase/client';
import { SubscriptionPlan, UserSubscription } from '@/types/subscription';

export const storageUtils = {
  // Subscription Plans
  getPlans: async (): Promise<SubscriptionPlan[]> => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Storage: Error reading plans:', error);
        return [];
      }

      const plans = (data || []).map(plan => ({
        id: plan.id,
        name: plan.name,
        price: plan.price,
        interval: plan.interval,
        features: plan.features,
        merchantAddress: plan.merchant_address,
        merchantName: plan.merchant_name,
        createdAt: new Date(plan.created_at).getTime(),
      }));

      console.log('Storage: Retrieved plans from database:', plans);
      return plans;
    } catch (error) {
      console.error('Storage: Error reading plans:', error);
      return [];
    }
  },

  savePlan: async (plan: SubscriptionPlan): Promise<SubscriptionPlan[]> => {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .insert({
          id: plan.id,
          name: plan.name,
          price: plan.price,
          interval: plan.interval,
          features: plan.features,
          merchant_address: plan.merchantAddress,
          merchant_name: plan.merchantName,
        });

      if (error) {
        console.error('Storage: Error saving plan:', error);
        throw error;
      }

      console.log('Storage: Plan saved successfully');
      return storageUtils.getPlans();
    } catch (error) {
      console.error('Storage: Error in savePlan:', error);
      throw error;
    }
  },

  deletePlan: async (planId: string): Promise<SubscriptionPlan[]> => {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .delete()
        .eq('id', planId);

      if (error) {
        console.error('Storage: Error deleting plan:', error);
        throw error;
      }

      console.log('Storage: Plan deleted successfully');
      return storageUtils.getPlans();
    } catch (error) {
      console.error('Storage: Error in deletePlan:', error);
      throw error;
    }
  },

  // User Subscriptions
  getUserSubscriptions: async (walletAddress?: string): Promise<UserSubscription[]> => {
    try {
      let query = supabase
        .from('user_subscriptions')
        .select('*')
        .order('timestamp', { ascending: false });

      if (walletAddress) {
        query = query.eq('wallet_address', walletAddress.toLowerCase());
      }

      const { data, error } = await query;

      if (error) {
        console.error('Storage: Error reading subscriptions:', error);
        return [];
      }

      const subscriptions = (data || []).map(sub => ({
        planId: sub.plan_id,
        plan: sub.plan_name,
        price: sub.price,
        txHash: sub.tx_hash,
        timestamp: new Date(sub.timestamp).getTime(),
        status: sub.status,
        merchantAddress: sub.merchant_address,
      }));

      return subscriptions;
    } catch (error) {
      console.error('Storage: Error in getUserSubscriptions:', error);
      return [];
    }
  },

  saveUserSubscription: async (
    subscription: UserSubscription,
    walletAddress: string
  ): Promise<UserSubscription[]> => {
    try {
      const { error } = await supabase
        .from('user_subscriptions')
        .insert({
          wallet_address: walletAddress.toLowerCase(),
          plan_id: subscription.planId,
          plan_name: subscription.plan,
          price: subscription.price,
          tx_hash: subscription.txHash,
          status: subscription.status,
          merchant_address: subscription.merchantAddress,
        });

      if (error) {
        console.error('Storage: Error saving subscription:', error);
        throw error;
      }

      console.log('Storage: Subscription saved successfully');
      return storageUtils.getUserSubscriptions(walletAddress);
    } catch (error) {
      console.error('Storage: Error in saveUserSubscription:', error);
      throw error;
    }
  },
};
