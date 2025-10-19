import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { TrendingUp, Users, DollarSign, Activity, Trash2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';
import { CreatePlanDialog } from '@/components/CreatePlanDialog';
import { storageUtils } from '@/utils/storage';
import { SubscriptionPlan } from '@/types/subscription';
import { usePushChain } from '@/hooks/usePushChain';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Navigation } from '@/components/Navigation';

interface MerchantStats {
  totalRevenue: number;
  subscribers: number;
  transactions: number;
  growth: number;
}

export default function Merchant() {
  const { account } = usePushChain();
  const { toast } = useToast();
  const [stats, setStats] = useState<MerchantStats>({
    totalRevenue: 0,
    subscribers: 0,
    transactions: 0,
    growth: 0,
  });
  const [myPlans, setMyPlans] = useState<SubscriptionPlan[]>([]);

  const loadData = async () => {
    if (!account) return;

    // Get all plans created by this merchant
    const allPlans = await storageUtils.getPlans();
    const merchantPlans = allPlans.filter(
      plan => plan.merchantAddress.toLowerCase() === account.toLowerCase()
    );
    setMyPlans(merchantPlans);

    // Calculate stats from all user subscriptions to merchant's plans
    const allUserSubs = await storageUtils.getUserSubscriptions();
    const merchantSubs = allUserSubs.filter(
      sub => sub.merchantAddress.toLowerCase() === account.toLowerCase()
    );
    
    const revenue = merchantSubs.reduce((acc, sub) => acc + parseFloat(sub.price), 0);
    
    // Calculate growth based on recent subscriptions
    const now = Date.now();
    const lastMonth = now - 30 * 24 * 60 * 60 * 1000;
    const recentSubs = merchantSubs.filter(sub => new Date(sub.timestamp).getTime() > lastMonth);
    const growthRate = merchantSubs.length > 0 ? (recentSubs.length / merchantSubs.length) * 100 : 0;
    
    setStats({
      totalRevenue: revenue,
      subscribers: merchantSubs.length,
      transactions: merchantSubs.length,
      growth: parseFloat(growthRate.toFixed(1)),
    });
  };

  useEffect(() => {
    loadData();
    window.addEventListener('plansUpdated', loadData);
    return () => window.removeEventListener('plansUpdated', loadData);
  }, [account]);

  const handleDeletePlan = async (planId: string) => {
    try {
      await storageUtils.deletePlan(planId);
      window.dispatchEvent(new Event('plansUpdated'));
      await loadData();
      toast({
        title: 'Plan deleted',
        description: 'The subscription plan has been removed',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete plan',
        variant: 'destructive',
      });
    }
  };

  // Dynamic chart data based on actual subscriptions
  const generateRevenueData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const now = new Date();
    const currentMonth = now.getMonth();
    
    return months.map((month, idx) => {
      // For current month, use actual data
      if (idx === 5) {
        return { month, revenue: stats.totalRevenue };
      }
      // For past months, simulate progressive growth
      return { 
        month, 
        revenue: parseFloat((stats.totalRevenue * ((idx + 1) / 6) * 0.8).toFixed(2))
      };
    });
  };

  const generateSubscriberData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    
    return months.map((month, idx) => {
      if (idx === 5) {
        return { month, count: stats.subscribers };
      }
      return { 
        month, 
        count: Math.floor(stats.subscribers * ((idx + 1) / 6) * 0.8)
      };
    });
  };

  const revenueData = generateRevenueData();
  const subscriberData = generateSubscriberData();

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-24 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold mb-2">Merchant Dashboard</h1>
            <p className="text-muted-foreground">Track your revenue and subscriber growth</p>
          </div>
          <CreatePlanDialog onPlanCreated={loadData} />
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="glass p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/20">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold gradient-text">{stats.totalRevenue.toFixed(2)} PC</p>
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
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Subscribers</p>
                  <p className="text-2xl font-bold">{stats.subscribers}</p>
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
                  <Activity className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Transactions</p>
                  <p className="text-2xl font-bold">{stats.transactions}</p>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="glass p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-green-500/20">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Growth Rate</p>
                  <p className="text-2xl font-bold text-green-500">+{stats.growth}%</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* My Plans */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <Card className="glass p-6">
            <h2 className="text-xl font-bold mb-6">My Subscription Plans</h2>
            {myPlans.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">You haven't created any plans yet</p>
                <CreatePlanDialog onPlanCreated={loadData} />
              </div>
            ) : (
              <div className="space-y-4">
                {myPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 rounded-lg border border-border/50 hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{plan.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {plan.price} PC/{plan.interval}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {plan.features.slice(0, 3).map((feature, idx) => (
                            <span key={idx} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                              {feature}
                            </span>
                          ))}
                          {plan.features.length > 3 && (
                            <span className="text-xs text-muted-foreground">+{plan.features.length - 3} more</span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeletePlan(plan.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="glass p-6">
              <h2 className="text-xl font-bold mb-6">Revenue Over Time</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background) / 0.9)',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(280 100% 70%)" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(280 100% 70%)' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="glass p-6">
              <h2 className="text-xl font-bold mb-6">Subscriber Growth</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={subscriberData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background) / 0.9)',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="hsl(217 91% 60%)" 
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        </div>
      </div>
      </div>
    </div>
  );
}
