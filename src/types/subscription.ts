export interface SubscriptionPlan {
  id: string;
  name: string;
  price: string;
  interval: string;
  features: string[];
  merchantAddress: string;
  merchantName: string;
  createdAt: number;
}

export interface UserSubscription {
  planId: string;
  plan: string;
  price: string;
  txHash: string;
  timestamp: number;
  status: string;
  merchantAddress: string;
}
