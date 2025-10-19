import { motion } from 'framer-motion';
import { SubscriptionCard } from './SubscriptionCard';
import { storageUtils } from '@/utils/storage';
import { useEffect, useState } from 'react';
import { SubscriptionPlan } from '@/types/subscription';
import { usePushChain } from '@/hooks/usePushChain';

export const Subscriptions = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const { account } = usePushChain();

  const loadPlans = async () => {
    const allPlans = await storageUtils.getPlans();
    console.log('Loading all plans globally:', allPlans);
    console.log('Total plans found:', allPlans.length);
    setPlans(allPlans);
  };

  useEffect(() => {
    loadPlans();
    
    // Listen for plan updates
    window.addEventListener('plansUpdated', loadPlans);
    
    // Listen for storage changes from other tabs/windows
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'subscription_plans' || e.key === null) {
        console.log('Storage changed, reloading plans');
        loadPlans();
      }
    };
    window.addEventListener('storage', handleStorage);
    
    // Force reload when component mounts or account changes
    const timer = setTimeout(loadPlans, 100);
    
    return () => {
      window.removeEventListener('plansUpdated', loadPlans);
      window.removeEventListener('storage', handleStorage);
      clearTimeout(timer);
    };
  }, [account]); // Reload when account changes

  return (
    <section id="subscriptions" className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-bold mb-4">
            Choose Your <span className="gradient-text">Plan</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            All payments processed instantly on Push Chain with PC tokens
          </p>
        </motion.div>

        {plans.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No subscription plans available yet.</p>
            <p className="text-sm text-muted-foreground mt-2">Merchants can create plans from the Merchant dashboard.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <SubscriptionCard key={plan.id} {...plan} showMerchant />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
