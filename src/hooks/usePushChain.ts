import { useState, useEffect } from 'react';
import { usePushWalletContext, usePushChainClient } from '@pushchain/ui-kit';
import { PushChain } from '@pushchain/core';
import { ethers } from 'ethers';

export const usePushChain = () => {
  const { connectionStatus } = usePushWalletContext();
  const { pushChainClient } = usePushChainClient();
  const [balance, setBalance] = useState<string>('0');
  const [account, setAccount] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchBalance = async () => {
      if (pushChainClient) {
        try {
          const accountAddr = pushChainClient.universal.account;
          setAccount(accountAddr);
          
          // Fetch balance via RPC using ethers
          const provider = new ethers.JsonRpcProvider('https://evm.rpc-testnet-donut-node1.push.org/');
          const bal = await provider.getBalance(accountAddr);
          setBalance(ethers.formatUnits(bal, 18));
        } catch (error) {
          console.error('Error fetching balance:', error);
        }
      }
    };

    fetchBalance();
    const interval = setInterval(fetchBalance, 10000); // Refresh every 10s

    return () => clearInterval(interval);
  }, [pushChainClient]);

  const sendTransaction = async (to: string, amount: string) => {
    if (!pushChainClient) throw new Error('Wallet not connected');
    
    setIsLoading(true);
    try {
      const value = PushChain.utils.helpers.parseUnits(amount, 18);
      const res = await pushChainClient.universal.sendTransaction({ 
        to: to as `0x${string}`, 
        value 
      });
      return res.hash;
    } catch (error) {
      console.error('Transaction error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const getExplorerUrl = (txHash: string) => {
    return pushChainClient?.explorer.getTransactionUrl(txHash);
  };

  return {
    connectionStatus,
    account,
    balance,
    isLoading,
    sendTransaction,
    getExplorerUrl,
    pushChainClient,
  };
};
