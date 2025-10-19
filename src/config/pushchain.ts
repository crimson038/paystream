export const PUSH_CHAIN_CONFIG = {
  rpcUrl: 'https://evm.rpc-testnet-donut-node1.push.org/',
  chainId: 42101,
  chainName: 'Push Chain Donut Testnet',
  nativeCurrency: {
    name: 'PC',
    symbol: 'PC',
    decimals: 18,
  },
  blockExplorerUrl: 'https://explorer-testnet-donut.push.org',
};

export const SUBSCRIPTION_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    price: '10',
    interval: 'month',
    features: ['Access to basic features', 'Email support', '5 GB storage'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '25',
    interval: 'month',
    features: ['All basic features', 'Priority support', '50 GB storage', 'Advanced analytics'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '100',
    interval: 'month',
    features: ['All pro features', '24/7 support', 'Unlimited storage', 'Custom integrations'],
  },
];
