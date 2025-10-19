import { motion } from 'framer-motion';
import { usePushChain } from '@/hooks/usePushChain';
import { Card } from '@/components/ui/card';
import { Wallet, Activity, Calendar, ExternalLink } from 'lucide-react';
import { PushUI } from '@pushchain/ui-kit';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { storageUtils } from '@/utils/storage';
import { UserSubscription } from '@/types/subscription';
import { Navigation } from '@/components/Navigation';

export default function Dashboard() {
  const { balance, account, connectionStatus, getExplorerUrl } = usePushChain();
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (connectionStatus !== PushUI.CONSTANTS.CONNECTION.STATUS.CONNECTED) {
      navigate('/');
      return;
    }

    const loadSubscriptions = async () => {
      if (account) {
        const userSubs = await storageUtils.getUserSubscriptions(account);
        setSubscriptions(userSubs);
      }
    };

    loadSubscriptions();
    window.addEventListener('plansUpdated', loadSubscriptions);
    
    return () => window.removeEventListener('plansUpdated', loadSubscriptions);
  }, [connectionStatus, navigate, account]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-24 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Manage your subscriptions and view your activity</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="glass p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/20">
                  <Wallet className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Balance</p>
                  <p className="text-2xl font-bold gradient-text">{parseFloat(balance).toFixed(4)} PC</p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="glass p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-secondary/20">
                  <Activity className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Active Subscriptions</p>
                  <p className="text-2xl font-bold">{subscriptions.length}</p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="glass p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-accent/20">
                  <Calendar className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold">
                    {subscriptions.reduce((acc, sub) => acc + parseFloat(sub.price), 0).toFixed(2)} PC
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Account Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <Card className="glass p-6">
            <h2 className="text-xl font-bold mb-4">Account Details</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Wallet Address</p>
                <p className="font-mono text-sm break-all">{account}</p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Subscriptions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="glass p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Active Subscriptions</h2>
              <Button onClick={() => navigate('/')} variant="outline" size="sm">
                Add New
              </Button>
            </div>

            {subscriptions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No active subscriptions</p>
                <Button onClick={() => navigate('/')}>Browse Plans</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {subscriptions.map((sub, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-border/50 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold mb-1">{sub.plan} Plan</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(sub.timestamp).toLocaleDateString()} • {sub.price} PC
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium">
                          {sub.status}
                        </span>
                        <a
                          href={getExplorerUrl(sub.txHash)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>
      </div>
    </div>
  );
}
