# AGENTS.md — Diam / PrivateOTC

Working in this repo? Here's what will bite you if you don't know it.

## Commands

```bash
pnpm install                 # workspace root
pnpm dev                     # Next.js frontend (http://localhost:3000)
pnpm build                   # all packages
pnpm type-check              # runs via husky pre-commit

pnpm contracts:build         # forge build
pnpm contracts:test          # forge test -vvv

pnpm agents:dev             # Node 22 autonomous agents
pnpm mcp:dev                # MCP server
```

## Critical invariant: Operator authorization

Both parties MUST call `setOperator(PrivateOTC, until)` on their cToken **before** settlement. If either hasn't, `_settleAtomic` reverts with "DiamCToken: not operator".

- Seed wallets authorized via: `pnpm --filter agents tsx src/seed/seed-authorize-operators.ts`
- UI: `OperatorAuth` banner (self-side), `OperatorWarning` blocker (counterparty side)

## Monorepo structure

```
packages/
├── contracts/         # Original (deprecated)
├── contracts-midnight/ # Midnight (ZK-based) - Active development
├── web/              # Next.js 16 + wagmi v2 + Tailwind v4
├── agents/           # Node 22, Vercel Cron + Functions
└── mcp-server/        # MCP SDK exposing OTC as AI tool
```

## Package entrypoints

- Contracts: `src/PrivateOTC.sol`, `src/DiamReceipt.sol`, `src/tokens/DiamCToken.sol`
- Web: `app/page.tsx` (landing), `app/providers.tsx` (wallet/queries)
- Agents: `src/agents/*`, seed scripts in `src/seed/*`
- MCP: `src/index.ts`

## Midnight/Compact patterns (NEW)

- **Confidential data**: Store commitments (`persistentHash`) in `ledger`
- **Witness functions**: Implemented in TypeScript, not in Compact
- **disclose()**: Required for parameters stored to ledger
- Use `persistentHash` for commitments, `MerkleTree` for balance verification

## Frontend quirks

- `"use client"` only when wallet/hooks/state needed; default to Server Components
- Tailwind v4: theme tokens in `globals.css` via `@theme {}`, use `var(--color-*)` in className
- Encrypted inputs: ALWAYS encrypt off-chain via `nox-client.encryptInput()` before write
- Hooks after early return = React error #310 — place all hooks above `if (loading) return`
- Receipt mint requires wallet is maker/taker/active-settler; random visitors see read-only notice

## Env vars

- Client (NEXT_PUBLIC_*): PRIVATE_OTC_ADDRESS, CUSDC_ADDRESS, CETH_ADDRESS, DIAM_RECEIPT_ADDRESS, WALLETCONNECT_PROJECT_ID, NOX_NETWORK, NOX_HANDLE_GATEWAY_URL
- Server-only: ARBITRUM_SEPOLIA_RPC_URL, ARBISCAN_API_KEY, CHAINGPT_API_KEY

## Midnight Migration (in progress)

PrivateOTC is being migrated to Midnight (ZK-based).

### Midnight-specific tooling

```bash
# Install Compact CLI (required for Midnight contracts)
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
compact update +0.27.0

# Start proof server (generates ZK proofs locally)
docker run -p 8080:8080 bricktowers/proof-server:6.1.0-alpha.6

# Compile Compact contracts
cd packages/contracts-midnight
compact build

# Deploy to Midnight Preprod
compact deploy --network preprod
```

### Midnight/Compact patterns (different from Nox)

- **Confidential data**: Store commitments (`persistentCommit`) in `ledger`, keep actual values in private state
- **Witnesses**: Functions declared in Compact but implemented in TypeScript (user's local machine)
- **No encrypted arithmetic**: Use Merkle trees + nullifiers instead of `euint256`
- **Disclose**: Use `disclose()` to reveal private data in circuit outputs
- **Public state**: Everything in `ledger` section is visible on-chain
- **Private state**: Only via witnesses, never leaves user's machine

### Wallet

- Use **Lace** browser extension instead of RainbowKit
- Faucet: https://faucet.preview.midnight.network/

### Key differences from Nox

| Nox (TEE) | Midnight (ZK) |
|-----------|---------------|
| `euint256` encrypted values | Commitments in Merkle tree |
| TEE executes computation | ZK circuit proves computation |
| `Nox.select()` for branches | Conditional logic in circuit |
| Hardware trust | Mathematical trust |

### Package structure (new)

```
packages/
├── contracts/           # Original (deprecated)
└── contracts-midnight/ # NEW - Compact contracts
    ├── src/
    │   └── PrivateOTC.cmt    # Main OTC contract
    ├── test/                 # Integration tests
    └── scripts/              # Deploy scripts
```

## See also

- Root `CLAUDE.md` — full context on stack, deployed addresses, operator invariant
- `packages/contracts/CLAUDE.md` — Solidity patterns (Vickrey loops, SVG construction)
- `packages/web/CLAUDE.md` — Frontend architecture, design system, contract addresses
- `MIDNIGHT.md` — Migration design document