import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X } from 'lucide-react';
import { storageUtils } from '@/utils/storage';
import { useToast } from '@/hooks/use-toast';
import { usePushChain } from '@/hooks/usePushChain';

export const CreatePlanDialog = ({ onPlanCreated }: { onPlanCreated: () => void }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [interval, setInterval] = useState('month');
  const [merchantName, setMerchantName] = useState('');
  const [features, setFeatures] = useState<string[]>(['']);
  const { toast } = useToast();
  const { account } = usePushChain();

  const handleAddFeature = () => {
    setFeatures([...features, '']);
  };

  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const updated = [...features];
    updated[index] = value;
    setFeatures(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!account) {
      toast({
        title: 'Wallet not connected',
        description: 'Please connect your wallet first',
        variant: 'destructive',
      });
      return;
    }

    const filteredFeatures = features.filter(f => f.trim() !== '');
    
    if (!name || !price || !merchantName || filteredFeatures.length === 0) {
      toast({
        title: 'Missing information',
        description: 'Please fill all required fields',
        variant: 'destructive',
      });
      return;
    }

    const plan = {
      id: `plan_${Date.now()}`,
      name,
      price,
      interval,
      features: filteredFeatures,
      merchantAddress: account,
      merchantName,
      createdAt: Date.now(),
    };

    console.log('Creating new plan:', plan);
    
    try {
      await storageUtils.savePlan(plan);
      console.log('Plan created successfully');
      
      // Dispatch event to notify other components
      window.dispatchEvent(new Event('plansUpdated'));
      
      toast({
        title: 'Plan created! 🎉',
        description: `${name} plan is now available for subscriptions`,
      });

      // Reset form
      setName('');
      setPrice('');
      setInterval('month');
      setMerchantName('');
      setFeatures(['']);
      setOpen(false);
      onPlanCreated();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create plan',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Create New Plan
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Subscription Plan</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="planName">Plan Name *</Label>
            <Input
              id="planName"
              placeholder="e.g., Pro Plan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="merchantName">Your Business Name *</Label>
            <Input
              id="merchantName"
              placeholder="e.g., My Company"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Price (PC) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                placeholder="10"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="interval">Billing Interval *</Label>
              <select
                id="interval"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
              >
                <option value="month">Monthly</option>
                <option value="year">Yearly</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Features *</Label>
              <Button type="button" onClick={handleAddFeature} size="sm" variant="outline">
                <Plus className="w-3 h-3 mr-1" />
                Add Feature
              </Button>
            </div>
            <div className="space-y-2">
              {features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="e.g., 24/7 Support"
                    value={feature}
                    onChange={(e) => handleFeatureChange(index, e.target.value)}
                  />
                  {features.length > 1 && (
                    <Button
                      type="button"
                      onClick={() => handleRemoveFeature(index)}
                      size="icon"
                      variant="ghost"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full">
              Create Plan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
