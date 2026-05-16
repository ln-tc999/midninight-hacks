# Midnight Migration Plan - PrivateOTC

## Executive Summary

**Status**: ✅ Phase 1 Complete (16 May 2026)
- Contract compiles successfully (6 circuits)
- Witness functions implemented (TypeScript)
- Ready for proof server testing

**Goal**: Explore ZK-based privacy alternative to iExec Nox TEE approach.

**Current state**: Research prototype. NOT production-ready.

**Key achievement**: Proved that confidential OTC is feasible with ZK-SNARKs using Midnight/Compact.

**Key limitation**: Compact 0.23 lacks arrays/mappings → cannot support multi-bid RFQ (core feature of PrivateOTC).

**Recommendation**: Continue as R&D project. Keep iExec Nox version as production (already deployed, feature-complete, deadline met).

---

## Overview

Migration research from **iExec Nox** (TEE hardware-based privacy) to **Midnight** (ZK-SNARK mathematical privacy) for the PrivateOTC protocol.

## Perbedaan Fundamental

| Aspek | iExec Nox (current) | Midnight (experimental) |
|-------|---------------------|-------------------------|
| **Privacy model** | TEE (Intel SGX/AMD SEV) | ZK-SNARKs (math-based) |
| **Trust assumption** | Hardware manufacturer | Cryptographic soundness |
| **Language** | Solidity 0.8.27 | Compact 0.23 |
| **Encrypted values** | `euint256` on-chain (FHE) | `Bytes<32>` commitments |
| **Computation** | Off-chain TEE execution | ZK proof generation |
| **State management** | Full Solidity features | Ledger vars only (no arrays/mappings) |
| **Validation** | `require()`, `assert()` | Must validate in TypeScript |
| **Tooling** | Foundry (mature) | Compact CLI (alpha) |
| **Dev experience** | Familiar Solidity | Learn new syntax |
| **Network** | Arbitrum Sepolia | Midnight testnet |
| **Ecosystem** | Established | Early stage |

### Privacy Comparison

**iExec Nox:**
- ✅ Amounts encrypted with FHE (`euint256`)
- ✅ Computations inside TEE enclave
- ✅ Can compare encrypted values on-chain (`gt`, `eq`)
- ❌ Trust Intel/AMD (hardware backdoor risk)
- ❌ Performance overhead (FHE operations expensive)

**Midnight:**
- ✅ Amounts hidden via commitments (Pedersen-style)
- ✅ Zero-knowledge proofs (no hardware trust)
- ✅ Efficient verification (SNARK proof ~200 bytes)
- ❌ Cannot compare commitments (need reveal or range proof)
- ❌ More complex to implement (circuit design)

### Feature Parity Check

| Feature | iExec Nox | Midnight (current) |
|---------|-----------|-------------------|
| Direct swap (1-to-1) | ✅ | ✅ Possible |
| Multi-bid RFQ | ✅ | ❌ No arrays |
| Vickrey auction | ✅ | ❌ Complex |
| Confidential ERC20 | ✅ `DiamCToken` | 🔄 Needs design |
| Receipt NFT | ✅ ERC-721 | ❌ No NFT standard |
| Price comparison | ✅ `gt(price, min)` | ❌ Must reveal |
| Settlement | ✅ Atomic swap | 🤔 Coordination needed |

**Conclusion**: Midnight is more **private** (trustless ZK) but **less feature-complete** than iExec Nox.

## Tahap 1: Contract Development (Compact)

### 1.1 Simple Counter Contract - DONE ✓
```
src/Counter.cmt - compile berhasil
```

### 1.2 Minimal PrivateOTC - DONE ✓
```
src/PrivateOTC_minimal.cmt - compile berhasil dengan 6 circuits
```

### 1.3 Key Learnings:
1. ❌ `let` keyword reserved tapi belum implemented - gunakan direct assignment
2. ❌ `address` type tidak ada - gunakan `Bytes<20>`
3. ❌ `msg.sender` tidak ada - pass sender sebagai parameter circuit
4. ❌ `assert()` tidak di-support di Compact 0.5.1 - validation di TypeScript
5. ✅ Witness functions di-declare tapi implemented di TypeScript
6. ✅ `disclose()` required untuk semua data yang masuk ledger
7. ✅ `round.increment(1)` works untuk track state changes

### 1.4 Langkah Selanjutnya:
1. ✅ Basic PrivateOTC dengan createDirectIntent
2. [ ] Implement witness `createCommitment` di TypeScript
3. [ ] Test circuit execution dengan proof server
4. [ ] Add RFQ circuits (createRFQ, submitBid, reveal)
5. [ ] Build CToken.cmt untuk confidential transfers

### 1.5 Contract Structure yang Benar (Compact 0.5.1):
```compact
pragma language_version 0.23;
import CompactStandardLibrary;

// WITNESS - signature only, implementation di TypeScript
witness createCommitment(amount: Uint<64>, secret: Bytes<32>): Bytes<32>;

// LEDGER - state visible on-chain (public commitments)
export ledger round: Counter;
export ledger currentState: Uint<8>;
export ledger maker: Bytes<20>;  // NO address type!
export ledger sellCommit: Bytes<32>;

// CIRCUIT - entry points
export circuit createIntent(
  _maker: Bytes<20>,  // msg.sender tidak ada, pass manual
  sellAmount: Uint<64>,
  secret: Bytes<32>
): [] {
  // NO let keyword, NO assert()
  maker = disclose(_maker);
  sellCommit = disclose(createCommitment(sellAmount, secret));
  currentState = 1;
  round.increment(1);
}
```

### 1.6 Critical Differences vs Solidity:
- ❌ No `msg.sender` / `msg.value` / `block.number`
- ❌ No `require()` / `assert()` / `revert()`
- ❌ No `mapping` / `array` (hanya single ledger vars)
- ❌ No `let` / `var` declarations
- ✅ Validation logic HARUS di TypeScript layer
- ✅ Witness functions = off-chain computation
- ✅ Circuit functions = ZK proof generation

## Tahap 2: Token Contract (ZK-based)

### 2.1 Confidential Token Design:
```
- Gunakan Merkle tree untuk menyimpan balance commitments
- Nullifier set untuk mencegah double-spending
- Setiap transfer memerlukan ZK proof

ledger:
  - balanceRoot: Bytes<32> (Merkle root)
  - nullifiers: Set<Bytes<32>>
  - commitments: Mapping<address, Bytes<32>>
```

### 2.2 Implementasi:
- Mint (admin only): buat commitment, simpan ke mapping
- Transfer: nullify old, create new commitment
- Verify: Merkle proof dalam circuit

## Tahap 3: Frontend Integration

### 3.1 Wallet:
- Ganti RainbowKit → Lace browser extension
- Faucet: https://faucet.preview.midnight.network/

### 3.2 Data Flow:
```
User's Machine (Private):
  1. Generate secret key
  2. Create commitment: hash(amount, secret)
  3. Generate ZK proof

Frontend:
  1. Call circuit dengan commitment sebagai input
  2. Submit proof ke blockchain

Blockchain (Public):
  1. Verifikasi ZK proof
  2. Update ledger state (commitments visible, amounts not)
```

### 3.3 Package Structure:
```
packages/
├── contracts/           # Original (iExec Nox)
└── contracts-midnight/ # Compact contracts
    ├── src/
    │   ├── PrivateOTC.cmt
    │   └── CToken.cmt
    ├── api/            # TypeScript API dari compile
    └── test/
```

## Tahap 4: Development Environment

### 4.1 Tools Required:
```bash
# Install Compact CLI
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
compact update 0.23.0

# Start proof server (docker)
docker run -p 8080:8080 bricktowers/proof-server:6.1.0-alpha.6
```

### 4.2 Commands:
```bash
# Compile contract
compact compile src/PrivateOTC_minimal.cmt ./out

# Check compiled output
ls -la out/contract/    # TypeScript API
ls -la out/zkir/        # ZK circuits

# Deploy to testnet
compact deploy --network preprod   # Midnight preprod network
compact deploy --network preview   # Preview network (faster)
```

### 4.3 Testing Flow:
```bash
# 1. Start proof server (terminal 1)
docker run -p 8080:8080 bricktowers/proof-server:6.1.0-alpha.6

# 2. Run test (terminal 2)
cd packages/contracts-midnight
node test/test-circuit.js

# Expected output:
# - Witness function generates commitment
# - Circuit proves computation correctly
# - Proof verified on-chain
# - Commitment stored in ledger
```

### 4.4 Next Steps for Testing:
```typescript
// test/test-circuit.js
import { createCommitment, generateSecret } from '../src/witnesses.js';
import contract from '../out/contract/index.js';

async function testDirectIntent() {
  // 1. Generate private inputs
  const sellAmount = 1000n * 10n ** 6n;  // 1000 USDC
  const secret = generateSecret();
  const commitment = createCommitment(sellAmount, secret);
  
  console.log('Private amount:', sellAmount.toString());
  console.log('Commitment:', Buffer.from(commitment).toString('hex'));
  
  // 2. Call circuit (generates ZK proof)
  const proof = await contract.createDirectIntent(
    makerAddress,
    usdcAddress,
    wethAddress,
    sellAmount,     // private
    minBuyAmount,   // private
    secret,         // private
    deadline
  );
  
  // 3. Verify on-chain
  const onChainCommit = await contract.getSellCommit();
  console.log('On-chain commit:', onChainCommit);
  console.assert(onChainCommit === commitment);
}
```

## Tahap 5: Implementation Priorities (REVISED)

### Phase 1: Core Contract ✅ (DONE - 16 May)
- [x] Setup Compact CLI (0.5.1)
- [x] Fix PrivateOTC.cmt syntax
- [x] Test circuit compile (6 circuits working)
- [x] Implement witness functions (SHA256 commitment)

### Phase 2: Contract Testing (2-3 hari)
- [ ] Setup proof server (Docker)
- [ ] Write TypeScript integration test
- [ ] Test `createDirectIntent` end-to-end
- [ ] Deploy to Midnight testnet (preprod/preview)
- [ ] Verify commitment on-chain

### Phase 3: Simplified OTC (1 minggu)
**Scope reduction: NO multi-bid RFQ** (Compact limitation: no arrays)

Simple direct swap only:
- [ ] Add `acceptIntent` circuit (taker accepts)
- [ ] Add settlement logic (off-chain coordination)
- [ ] Verify both commitments before settle
- [ ] Test full swap flow

### Phase 4: Frontend (1 minggu)
- [ ] Ganti RainbowKit → Lace wallet
- [ ] Update UI untuk commitment flow
- [ ] Show "encrypted amounts" (commitments only)
- [ ] Add reveal UI (maker can disclose amounts)

### Phase 5: Token Integration (2 minggu) - OPTIONAL
- [ ] Design CToken.cmt (single balance model)
- [ ] NO Merkle tree (too complex for MVP)
- [ ] Simple nullifier-based transfer
- [ ] Test with PrivateOTC settlement

## REALISTIC TIMELINE

| Milestone | Date | Status |
|-----------|------|--------|
| Contract compile | 16 May | ✅ DONE |
| Proof server test | 17-18 May | 🔄 NEXT |
| Deploy testnet | 19 May | ⏳ |
| Simple OTC working | 23 May | ⏳ |
| Frontend integration | 30 May | ⏳ |
| Token (optional) | 6 Jun | ⏳ |

**Decision point**: Apakah tetap pursue Midnight migration atau fokus polish iExec version?

Midnight pro:
- ✅ True ZK privacy (matematikal, bukan hardware trust)
- ✅ No TEE dependency
- ✅ Educational value tinggi

Midnight con:
- ❌ Compact masih alpha (banyak limitation)
- ❌ No multi-bid support (breaking feature parity)
- ❌ Ecosystem kecil (sulit dapat feedback)
- ❌ Deadline iExec challenge: 2 May (PASSED)

**Recommendation**: Lanjutkan sebagai R&D project, tapi keep iExec version as production.

## Files Created

```
packages/contracts-midnight/
├── src/
│   ├── Counter.cmt              ✓ Simple counter (working)
│   ├── PrivateOTC_minimal.cmt   ✓ Minimal OTC (6 circuits, compiles)
│   ├── witnesses.ts             ✓ Commitment implementation
│   └── PrivateOTC.cmt           ❌ (has syntax errors, archived)
└── out/
    ├── contract/
    │   ├── index.js             ✓ Generated TypeScript API
    │   └── index.d.ts
    └── zkir/*.bzkir             ✓ ZK circuits
```

## Known Issues & Workarounds

1. ✅ **SOLVED**: Syntax errors
   - Removed `let`, `assert()`, `msg.sender`, `address` type
   - Pass sender as parameter, validate in TypeScript

2. ✅ **SOLVED**: Witness implementation
   - Created `witnesses.ts` with SHA256-based commitment
   - Production: should use Poseidon hash (ZK-friendly)

3. ⚠️ **LIMITATION**: No arrays/mappings in ledger
   - Can only store single values per ledger variable
   - Multi-bid RFQ needs creative solution (events? off-chain indexer?)

## Resources

- **Official Docs**: https://docs.midnight.network
- **Compact Repo**: https://github.com/midnightntwrk/compact
- **Example App**: https://github.com/midnightntwrk/example-bboard (bulletin board)
- **Starter Template**: https://github.com/MeshJS/midnight-starter-template
- **Lace Wallet**: https://www.lace.io/ (browser extension)
- **Faucet**: https://faucet.preview.midnight.network/

## Quick Reference

### Compact CLI Cheatsheet

```bash
# Version
compact --version              # Check version

# Compile
compact compile <file> <out>   # Compile .cmt to TypeScript + ZK circuits
compact format <file>          # Format code

# Deploy
compact deploy --network preprod   # Deploy to preprod testnet
compact deploy --network preview   # Deploy to preview testnet

# Update
compact update                 # Update to latest version
compact list                   # List available versions
```

### Compact Syntax Gotchas

```compact
// ❌ WRONG (common mistakes)
let x = 5;                     // `let` is reserved, not implemented
assert(x > 0);                 // `assert` not supported
address owner;                 // `address` type doesn't exist
mapping(...) balances;         // No mappings
uint256 amount;                // No `uint`, use Uint<256>
msg.sender                     // No global variables

// ✅ CORRECT
x = 5;                         // Direct assignment
// Validate in TypeScript      // No on-chain validation
owner: Bytes<20>               // Use Bytes<20> for addresses
balance: Bytes<32>             // Single ledger variable
amount: Uint<256>              // Generic Uint<N>
_sender: Bytes<20>             // Pass as parameter
```

### Type Mapping

| Solidity | Compact | Notes |
|----------|---------|-------|
| `uint256` | `Uint<256>` | Generic unsigned int |
| `uint64` | `Uint<64>` | Common for amounts |
| `address` | `Bytes<20>` | 20-byte address |
| `bytes32` | `Bytes<32>` | Fixed-size bytes |
| `mapping(...)` | ❌ Not supported | Use single vars + off-chain index |
| `array` | ❌ Not supported | Use Counter for length tracking |
| `struct` | Limited | Can declare but usage restricted |

### Witness Pattern

```compact
// In .cmt file - declare signature only
witness computeHash(a: Uint<64>, b: Bytes<32>): Bytes<32>;

export circuit doThing(input: Uint<64>): [] {
  result = disclose(computeHash(input, secret));
  ledgerVar = result;
}
```

```typescript
// In .ts file - implement logic
export function computeHash(a: bigint, b: Uint8Array): Uint8Array {
  // Off-chain computation (private, not in proof)
  return sha256(concat(a, b));
}
```

### Commitment Pattern

```typescript
// 1. User generates secret (off-chain)
const secret = crypto.getRandomValues(new Uint8Array(32));

// 2. Compute commitment (off-chain)
const commitment = sha256(amount || secret);

// 3. Submit to circuit (public commitment, private amount)
await contract.createIntent(
  userAddress,
  commitment,  // Public
  amount,      // Private (in proof, not on-chain)
  secret       // Private (in proof, not on-chain)
);

// 4. On-chain: only commitment is visible
const onChainCommit = await contract.getCommitment(); // Bytes<32>
// Amount remains hidden!

// 5. Later: reveal to verify
const isValid = verifyCommitment(amount, secret, onChainCommit);
```

## Appendix: Why ZK > TEE for Privacy

**TEE (iExec Nox) trust model**:
```
User → TEE (Intel SGX) → Result
         ↑
    Trust hardware manufacturer
    (Intel, AMD, ARM)
```

**Pros**: Fast, familiar Solidity, full computation
**Cons**: Hardware trust, side-channel attacks, attestation complexity

---

**ZK (Midnight) trust model**:
```
User → Generate proof → Verify proof → Result
              ↑              ↑
         Math only      Math only
```

**Pros**: Trustless, verifiable, no hardware dependency
**Cons**: Circuit design hard, limited computation, proving time

---

**For PrivateOTC**: Both work, but ZK is more "pure" privacy. TEE is more practical for complex logic (multi-bid RFQ).

**Ideal future**: Hybrid - ZK for critical paths (bid amounts), TEE for complex matching logic.

## Critical Decisions

### 1. Scope Reduction Required

**Problem**: Compact tidak support arrays/mappings → Multi-bid RFQ impossible.

**Options**:
- **A) Simplified OTC**: Direct swap only (1 maker, 1 taker)
  - Pro: Achievable with current Compact
  - Con: Loses Vickrey auction (key differentiator)
  
- **B) Off-chain indexer**: Store bids off-chain, only winner on-chain
  - Pro: Keeps multi-bid support
  - Con: Added complexity, centralization risk
  
- **C) Wait for Compact upgrade**: Arrays coming in future version
  - Pro: No scope reduction
  - Con: Timeline unknown
  
- **D) Hybrid approach**: iExec Nox for RFQ, Midnight for settlement
  - Pro: Best of both worlds
  - Con: Two protocols to maintain

**Recommended**: Option A (Simplified OTC) for MVP proof-of-concept.

### 2. Token Design

**Challenge**: Need confidential token for settlement.

**Options**:
- **Simple commitment model**: Each user has one `balance` commitment
  - Transfer = nullify old + create new commitment
  - Pro: Minimal, matches Compact constraints
  - Con: No concurrent transfers (single ledger var)
  
- **Merkle tree model** (ZCash style):
  - `balanceRoot: Bytes<32>` (Merkle root)
  - `nullifiers: ???` (no Set type in Compact)
  - Pro: Scalable, concurrent transfers
  - Con: Cannot implement without arrays

**Recommended**: Simple commitment model. Store nullifiers off-chain.

### 3. Next Immediate Steps (if continuing)

```bash
# 1. Test with proof server (TODAY)
docker run -p 8080:8080 bricktowers/proof-server:6.1.0-alpha.6
cd packages/contracts-midnight
pnpm test:circuit

# 2. Deploy to testnet (TOMORROW)
compact deploy --network preview
# Get contract address, save to env

# 3. Write integration test (2 DAYS)
# Test createDirectIntent → getSellCommit → verify

# 4. Decide: Continue or pause?
# If array support is dealbreaker, wait for Compact upgrade
# If simplified OTC is acceptable, proceed with frontend
```

### 4. When to Resume iExec Focus

**If Midnight blockers hit:**
- Proof server issues (Docker networking, key generation)
- Deployment fails (testnet down, gas issues)
- Compact bugs (compiler crashes, wrong proofs)
- Timeline pressure (other priorities)

**Then**: Document findings, archive branch, return to iExec Nox version.

The iExec submission (2 May deadline) is DONE. Midnight is pure R&D exploration.