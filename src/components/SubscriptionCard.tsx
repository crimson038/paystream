import { motion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePushChain } from '@/hooks/usePushChain';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { PushUI } from '@pushchain/ui-kit';
import { storageUtils } from '@/utils/storage';
import { SubscriptionPlan } from '@/types/subscription';

interface SubscriptionCardProps extends SubscriptionPlan {
  showMerchant?: boolean;
}

export const SubscriptionCard = ({
  id,
  name,
  price,
  interval,
  features,
  merchantAddress,
  merchantName,
  showMerchant = false,
}: SubscriptionCardProps) => {
  const { sendTransaction, connectionStatus, getExplorerUrl, account } = usePushChain();
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleSubscribe = async () => {
    if (connectionStatus !== PushUI.CONSTANTS.CONNECTION.STATUS.CONNECTED) {
      toast({
        title: 'Wallet not connected',
        description: 'Please connect your wallet first',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);
    try {
      const txHash = await sendTransaction(merchantAddress, price);
      
      toast({
        title: 'Subscription activated! 🎉',
        description: (
          <div className="space-y-2">
            <p>Transaction confirmed</p>
            <a
              href={getExplorerUrl(txHash)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline text-sm"
            >
              View on Explorer →
            </a>
          </div>
        ),
      });

      // Store subscription in database
      const subscription = {
        planId: id,
        plan: name,
        price,
        txHash,
        timestamp: Date.now(),
        status: 'active',
        merchantAddress,
      };
      
      await storageUtils.saveUserSubscription(subscription, account);
      
    } catch (error) {
      toast({
        title: 'Transaction failed',
        description: 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="glass p-8 rounded-2xl hover:border-primary/50 transition-all"
    >
      <div className="mb-6">
        <h3 className="text-2xl font-bold mb-2">{name}</h3>
        {showMerchant && (
          <p className="text-sm text-muted-foreground mb-2">by {merchantName}</p>
        )}
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold gradient-text">{price}</span>
          <span className="text-muted-foreground">PC/{interval}</span>
        </div>
      </div>

      <ul className="space-y-4 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3">
            <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <span className="text-muted-foreground">{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={handleSubscribe}
        disabled={isProcessing}
        className="w-full gradient-primary text-primary-foreground hover:opacity-90 font-semibold"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          'Subscribe Now'
        )}
      </Button>
    </motion.div>
  );
};
