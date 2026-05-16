/**
 * React hooks for Midnight PrivateOTC
 *
 * These will integrate with the Next.js frontend
 */

import { useState, useCallback } from 'react';
import {
  createCommitment,
  generateSecret,
  addressToBytes,
  MIDNIGHT_CONFIG,
  type MidnightIntent
} from './index.js';

/**
 * Hook for creating a direct intent on Midnight
 */
export function useCreateMidnightIntent() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [secret, setSecret] = useState<Uint8Array | null>(null);

  const createIntent = useCallback(async (params: {
    maker: string;           // hex address
    sellToken: string;       // hex address
    buyToken: string;        // hex address
    sellAmount: bigint;      // wei
    minBuyAmount: bigint;    // wei
    deadline: bigint;        // unix timestamp
  }) => {
    setIsLoading(true);
    setError(null);

    try {
      // 1. Generate secret (off-chain)
      const newSecret = generateSecret();
      setSecret(newSecret);

      // 2. Create commitments (off-chain)
      const sellCommit = createCommitment(params.sellAmount, newSecret);
      const minCommit = createCommitment(params.minBuyAmount, newSecret);

      // 3. Convert addresses to Bytes<20>
      const makerBytes = addressToBytes(params.maker);
      const sellTokenBytes = addressToBytes(params.sellToken);
      const buyTokenBytes = addressToBytes(params.buyToken);

      // 4. Call circuit (generates ZK proof)
      // TODO: Import and call contract.createDirectIntent()
      console.log('Creating Midnight intent:', {
        maker: params.maker,
        sellCommit: Buffer.from(sellCommit).toString('hex'),
        minCommit: Buffer.from(minCommit).toString('hex'),
        deadline: params.deadline.toString(),
      });

      // Mock for now
      const txHash = '0x' + Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex');

      return {
        txHash,
        secret: newSecret,
        sellCommit,
        minCommit,
      };

    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    createIntent,
    isLoading,
    error,
    secret,
  };
}

/**
 * Hook for reading Midnight intent state
 */
export function useMidnightIntent(intentId?: number) {
  const [intent, setIntent] = useState<MidnightIntent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!intentId) return;

    setIsLoading(true);
    setError(null);

    try {
      // TODO: Call contract view functions
      // const state = await contract.getState();
      // const maker = await contract.getMaker();
      // const sellCommit = await contract.getSellCommit();
      // const minCommit = await contract.getMinCommit();

      console.log('Reading Midnight intent:', intentId);

      // Mock for now
      setIntent(null);

    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
    } finally {
      setIsLoading(false);
    }
  }, [intentId]);

  return {
    intent,
    isLoading,
    error,
    refresh,
  };
}

/**
 * Hook for wallet connection (Lace)
 */
export function useMidnightWallet() {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const connect = useCallback(async () => {
    try {
      // TODO: Integrate Lace wallet
      // const lace = window.cardano?.lace;
      // if (!lace) throw new Error('Lace wallet not found');
      // const address = await lace.enable();

      console.log('Connecting to Lace wallet...');
      throw new Error('Lace wallet integration not yet implemented');

    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    }
  }, []);

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setAddress(null);
  }, []);

  return {
    isConnected,
    address,
    error,
    connect,
    disconnect,
  };
}
