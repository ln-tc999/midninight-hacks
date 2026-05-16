/**
 * Witness implementations for PrivateOTC
 *
 * Witnesses are off-chain computations that generate private inputs for ZK circuits.
 * The circuit uses these values but never reveals them on-chain.
 */

import { createHash } from 'crypto';

/**
 * Create a Pedersen-style commitment: H(amount || secret)
 *
 * In production, this should use a proper commitment scheme like:
 * - Pedersen commitment: C = g^amount * h^secret
 * - Poseidon hash (ZK-friendly)
 *
 * For now, using SHA256 for simplicity.
 */
export function createCommitment(
  amount: bigint,
  secret: Uint8Array
): Uint8Array {
  if (secret.length !== 32) {
    throw new Error('Secret must be 32 bytes');
  }

  // Convert amount to 8-byte buffer (Uint<64>)
  const amountBuffer = new ArrayBuffer(8);
  const view = new DataView(amountBuffer);
  view.setBigUint64(0, amount, false); // big-endian

  // Concatenate: amount (8 bytes) + secret (32 bytes)
  const input = new Uint8Array(40);
  input.set(new Uint8Array(amountBuffer), 0);
  input.set(secret, 8);

  // Hash with SHA256
  const hash = createHash('sha256').update(input).digest();

  return new Uint8Array(hash);
}

/**
 * Generate a random 32-byte secret for commitments
 */
export function generateSecret(): Uint8Array {
  const secret = new Uint8Array(32);
  crypto.getRandomValues(secret);
  return secret;
}

/**
 * Verify a commitment matches the claimed amount and secret
 */
export function verifyCommitment(
  amount: bigint,
  secret: Uint8Array,
  commitment: Uint8Array
): boolean {
  const computed = createCommitment(amount, secret);

  if (computed.length !== commitment.length) return false;

  for (let i = 0; i < computed.length; i++) {
    if (computed[i] !== commitment[i]) return false;
  }

  return true;
}

/**
 * Example usage:
 *
 * ```typescript
 * // Maker wants to sell 1000 USDC
 * const sellAmount = 1000n * 10n ** 6n; // 1000 USDC (6 decimals)
 * const secret = generateSecret();
 * const commitment = createCommitment(sellAmount, secret);
 *
 * // Submit commitment to circuit
 * await contract.createDirectIntent(
 *   maker,
 *   usdcAddress,
 *   wethAddress,
 *   sellAmount,      // private input
 *   minBuyAmount,    // private input
 *   secret,          // private input
 *   deadline
 * );
 *
 * // On-chain: only commitment is visible, not the amount
 * const onChainCommit = await contract.getSellCommit();
 * console.log(commitment === onChainCommit); // true
 *
 * // Later: verify off-chain
 * const isValid = verifyCommitment(sellAmount, secret, onChainCommit);
 * ```
 */
