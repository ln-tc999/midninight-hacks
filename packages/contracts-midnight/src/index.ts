/**
 * Midnight PrivateOTC Integration
 *
 * Export everything needed for frontend integration
 */

export {
  createCommitment,
  generateSecret,
  verifyCommitment
} from './witnesses.js';

// Re-export generated contract API when available
// export * from '../out/contract/index.js';

/**
 * Contract configuration
 */
export const MIDNIGHT_CONFIG = {
  // Will be set after deployment
  contractAddress: process.env.NEXT_PUBLIC_MIDNIGHT_CONTRACT_ADDRESS || '',
  network: process.env.NEXT_PUBLIC_MIDNIGHT_NETWORK || 'preview',
  proofServerUrl: process.env.NEXT_PUBLIC_MIDNIGHT_PROOF_SERVER || 'http://localhost:8080',
} as const;

/**
 * State machine states
 */
export enum IntentState {
  Idle = 0,
  DirectIntent = 1,
  RFQOpen = 2,
  RFQFinalized = 3,
}

/**
 * Type definitions matching Compact contract
 */
export interface MidnightIntent {
  maker: Uint8Array;           // Bytes<20>
  sellToken: Uint8Array;       // Bytes<20>
  buyToken: Uint8Array;        // Bytes<20>
  sellCommit: Uint8Array;      // Bytes<32>
  minCommit: Uint8Array;       // Bytes<32>
  deadline: bigint;            // Uint<64>
  currentState: IntentState;
}

/**
 * Helper to convert hex address to Bytes<20>
 */
export function addressToBytes(address: string): Uint8Array {
  const hex = address.startsWith('0x') ? address.slice(2) : address;
  if (hex.length !== 40) {
    throw new Error(`Invalid address length: ${hex.length}, expected 40`);
  }
  return new Uint8Array(Buffer.from(hex, 'hex'));
}

/**
 * Helper to convert Bytes<20> to hex address
 */
export function bytesToAddress(bytes: Uint8Array): string {
  if (bytes.length !== 20) {
    throw new Error(`Invalid bytes length: ${bytes.length}, expected 20`);
  }
  return '0x' + Buffer.from(bytes).toString('hex');
}

/**
 * Format commitment for display
 */
export function formatCommitment(commitment: Uint8Array): string {
  return '0x' + Buffer.from(commitment).toString('hex');
}

/**
 * Parse commitment from hex string
 */
export function parseCommitment(hex: string): Uint8Array {
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  if (clean.length !== 64) {
    throw new Error(`Invalid commitment length: ${clean.length}, expected 64`);
  }
  return new Uint8Array(Buffer.from(clean, 'hex'));
}
