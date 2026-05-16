# PrivateOTC on Midnight

ZK-SNARK based confidential OTC desk using Compact smart contracts.

## Status

🔬 **Research Prototype** - Phase 1 Complete (16 May 2026)

- ✅ Contract compiles (6 circuits)
- ✅ Witness functions implemented
- ⏳ Proof server testing pending
- ⏳ Testnet deployment pending

## Quick Start

```bash
# Compile contract
compact compile src/PrivateOTC_minimal.cmt ./out

# Start proof server (required for testing)
docker run -p 8080:8080 bricktowers/proof-server:6.1.0-alpha.6

# Deploy to testnet
compact deploy --network preview
```

## Files

```
src/
├── PrivateOTC_minimal.cmt   # Main contract (6 circuits)
├── witnesses.ts             # Commitment implementation
├── Counter.cmt              # Test contract
└── *.cmt                    # Experimental versions

out/
├── contract/
│   ├── index.js            # Generated TypeScript API
│   └── index.d.ts
└── zkir/*.bzkir            # Compiled ZK circuits
```

## Circuits

| Circuit | Description | Inputs |
|---------|-------------|--------|
| `createDirectIntent` | Create a direct swap intent | maker, tokens, amounts (private), deadline |
| `getState` | View current state | - |
| `getMaker` | View maker address | - |
| `getSellCommit` | View sell amount commitment | - |
| `getMinCommit` | View min buy commitment | - |
| `cancelIntent` | Cancel intent | - |

## How It Works

### 1. Commitment Generation (Off-chain)

```typescript
import { createCommitment, generateSecret } from './src/witnesses';

// Private inputs
const sellAmount = 1000n * 10n ** 6n;  // 1000 USDC
const secret = generateSecret();        // 32 random bytes

// Generate commitment
const commitment = createCommitment(sellAmount, secret);
// commitment = SHA256(sellAmount || secret)
```

### 2. Create Intent (ZK Proof)

```typescript
// Submit to circuit - generates ZK proof
await contract.createDirectIntent(
  makerAddress,    // public
  sellToken,       // public
  buyToken,        // public
  sellAmount,      // PRIVATE (in proof only)
  minBuyAmount,    // PRIVATE (in proof only)
  secret,          // PRIVATE (in proof only)
  deadline         // public
);
```

### 3. On-chain Storage

```
Ledger (public):
├── maker: 0x1234...           ← visible
├── sellToken: 0xUSDC...       ← visible
├── sellCommit: 0xabc123...    ← visible (commitment)
└── sellAmount: ???            ← HIDDEN (not stored)
```

### 4. Verification (Off-chain)

```typescript
// Anyone can verify if they know the secret
const isValid = verifyCommitment(
  1000n * 10n ** 6n,  // claimed amount
  secret,              // revealed secret
  onChainCommitment    // from ledger
);
// Returns true if commitment matches
```

## Key Differences from Solidity

| Feature | Solidity | Compact |
|---------|----------|---------|
| Variables | `let`, `var` | Direct assignment |
| Validation | `require()`, `assert()` | Validate in TypeScript |
| Address type | `address` | `Bytes<20>` |
| Arrays | `uint[]`, `mapping` | ❌ Not supported |
| Global vars | `msg.sender`, `block.timestamp` | Pass as parameters |

## Limitations

### 1. No Arrays/Mappings

**Impact**: Cannot store multiple bids on-chain.

**Workaround**: Simplified OTC (1 maker → 1 taker only), or use off-chain indexer.

### 2. No On-chain Validation

**Impact**: No `require(amount > 0)` in circuit.

**Workaround**: Validate in TypeScript before submitting proof.

### 3. Single Ledger Variables

**Impact**: Only one `currentState` for entire contract.

**Workaround**: Use round counter + off-chain state machine.

## Midnight Features

| Aspect | Description |
|--------|--------------|
| **Privacy** | ZK proofs (mathematical, trustless) |
| **Language** | Compact (ZK circuit language) |
| **Trust** | Cryptography only (no hardware) |
| **Data Flow** | Commitments on-chain, amounts stay private |

## Current Focus

- Simplify contract to work within Compact constraints
- Use single ledger state + round counter for ordering
- Focus on Direct OTC first, then expand to RFQ

## Next Steps

See `../../MIDNIGHT_PLANNING.md` for full migration plan.

**If continuing**:
1. Test with proof server
2. Deploy to preview network
3. Build simplified frontend
4. Implement CToken (confidential token)

## Resources

- [Midnight Docs](https://docs.midnight.network)
- [Compact Repo](https://github.com/midnightntwrk/compact)
- [Example Bulletin Board](https://github.com/midnightntwrk/example-bboard)
- [Planning Doc](../../MIDNIGHT_PLANNING.md)

---

**Status**: Active development - Compact contract syntax being refined.
