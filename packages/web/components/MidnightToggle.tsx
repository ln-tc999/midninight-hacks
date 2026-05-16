/**
 * Toggle between iExec Nox (TEE) and Midnight (ZK) mode
 */
'use client';

import { useState } from 'react';
import { Shield, Zap } from 'lucide-react';

export type PrivacyMode = 'nox' | 'midnight';

export function MidnightToggle({
  mode = 'nox',
  onChange,
}: {
  mode?: PrivacyMode;
  onChange?: (mode: PrivacyMode) => void;
}) {
  const [selected, setSelected] = useState<PrivacyMode>(mode);

  const handleChange = (newMode: PrivacyMode) => {
    setSelected(newMode);
    onChange?.(newMode);
  };

  return (
    <div className="inline-flex items-center gap-2 rounded-lg bg-surface p-1 border border-muted">
      {/* iExec Nox (TEE) */}
      <button
        onClick={() => handleChange('nox')}
        className={`
          inline-flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm
          transition-all duration-200
          ${selected === 'nox'
            ? 'bg-primary text-primary-fg shadow-sm'
            : 'text-fg-muted hover:text-fg hover:bg-surface-hover'
          }
        `}
      >
        <Shield className="w-4 h-4" />
        <span>iExec Nox</span>
        <span className="text-xs opacity-70">(TEE)</span>
      </button>

      {/* Midnight (ZK) */}
      <button
        onClick={() => handleChange('midnight')}
        className={`
          inline-flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm
          transition-all duration-200
          ${selected === 'midnight'
            ? 'bg-primary text-primary-fg shadow-sm'
            : 'text-fg-muted hover:text-fg hover:bg-surface-hover'
          }
        `}
      >
        <Zap className="w-4 h-4" />
        <span>Midnight</span>
        <span className="text-xs opacity-70">(ZK)</span>
      </button>
    </div>
  );
}

/**
 * Info banner explaining the difference
 */
export function MidnightModeInfo({ mode }: { mode: PrivacyMode }) {
  if (mode === 'nox') {
    return (
      <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-blue-400 mb-1">iExec Nox (TEE Privacy)</h4>
            <p className="text-sm text-fg-muted">
              Amounts encrypted with Fully Homomorphic Encryption (FHE).
              Computations execute inside Intel SGX / AMD SEV trusted hardware.
              <strong className="text-fg"> Production-ready, full feature support.</strong>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-purple-500/20 bg-purple-500/10 p-4">
      <div className="flex items-start gap-3">
        <Zap className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="font-semibold text-purple-400 mb-1">Midnight (ZK Privacy) — Research</h4>
          <p className="text-sm text-fg-muted">
            Amounts hidden via cryptographic commitments (Pedersen-style).
            Zero-knowledge proofs verify correctness without revealing values.
            <strong className="text-yellow-400"> ⚠️ Experimental: simplified features only (no multi-bid RFQ).</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
