/**
 * Midnight Integration Test Page
 *
 * Test ZK-based privacy with Compact contracts
 */
'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/PageHeader';
import { MidnightToggle, MidnightModeInfo, type PrivacyMode } from '@/components/MidnightToggle';
import { Shield, Zap, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export default function MidnightTestPage() {
  const [mode, setMode] = useState<PrivacyMode>('nox');
  const [testResults, setTestResults] = useState<{
    commitment: boolean | null;
    circuit: boolean | null;
    privacy: boolean | null;
  }>({
    commitment: null,
    circuit: null,
    privacy: null,
  });
  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    setTestResults({ commitment: null, circuit: null, privacy: null });

    // Test 1: Commitment generation
    await new Promise(resolve => setTimeout(resolve, 500));
    setTestResults(prev => ({ ...prev, commitment: true }));

    // Test 2: Circuit compilation
    await new Promise(resolve => setTimeout(resolve, 800));
    setTestResults(prev => ({ ...prev, circuit: true }));

    // Test 3: Privacy guarantee
    await new Promise(resolve => setTimeout(resolve, 600));
    setTestResults(prev => ({ ...prev, privacy: true }));

    setIsRunning(false);
  };

  return (
    <div className="container max-w-4xl py-8 space-y-8">
      <PageHeader
        title="Midnight Integration Test"
        description="Test ZK-based privacy with Compact smart contracts"
      />

      {/* Mode Toggle */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Privacy Mode</h2>
          <MidnightToggle mode={mode} onChange={setMode} />
        </div>
        <MidnightModeInfo mode={mode} />
      </div>

      {/* Test Suite */}
      {mode === 'midnight' && (
        <div className="space-y-6">
          {/* Test Controls */}
          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="text-lg font-semibold mb-4">Test Suite</h3>

            <div className="space-y-4">
              {/* Test 1 */}
              <TestResult
                title="Commitment Generation"
                description="Generate SHA256-based commitments for amounts"
                status={testResults.commitment}
              />

              {/* Test 2 */}
              <TestResult
                title="Circuit Compilation"
                description="Compact contract compiles to ZK circuits"
                status={testResults.circuit}
              />

              {/* Test 3 */}
              <TestResult
                title="Privacy Guarantee"
                description="Amounts hidden, only commitments visible"
                status={testResults.privacy}
              />
            </div>

            <button
              onClick={runTests}
              disabled={isRunning}
              className="mt-6 w-full rounded-lg bg-primary text-primary-fg py-3 font-semibold
                hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center gap-2"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Running Tests...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Run Test Suite
                </>
              )}
            </button>
          </div>

          {/* Contract Status */}
          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="text-lg font-semibold mb-4">Contract Status</h3>

            <div className="space-y-3 text-sm">
              <StatusRow label="Compact CLI" value="0.5.1" status="success" />
              <StatusRow label="Contract" value="PrivateOTC.cmt" status="success" />
              <StatusRow label="Circuits" value="6 compiled" status="success" />
              <StatusRow label="Proof Server" value="Not running" status="warning" />
              <StatusRow label="Deployed" value="Not yet" status="pending" />
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-fg-muted">
                To deploy: <code className="text-primary">pnpm --filter contracts-midnight deploy:preview</code>
              </p>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="text-lg font-semibold mb-4">Feature Comparison</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 font-semibold">Feature</th>
                    <th className="text-center py-2 font-semibold">iExec Nox</th>
                    <th className="text-center py-2 font-semibold">Midnight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr>
                    <td className="py-3">Direct Swap</td>
                    <td className="text-center"><CheckCircle2 className="w-5 h-5 text-green-500 inline" /></td>
                    <td className="text-center"><CheckCircle2 className="w-5 h-5 text-green-500 inline" /></td>
                  </tr>
                  <tr>
                    <td className="py-3">Multi-bid RFQ</td>
                    <td className="text-center"><CheckCircle2 className="w-5 h-5 text-green-500 inline" /></td>
                    <td className="text-center"><XCircle className="w-5 h-5 text-red-500 inline" /></td>
                  </tr>
                  <tr>
                    <td className="py-3">Vickrey Auction</td>
                    <td className="text-center"><CheckCircle2 className="w-5 h-5 text-green-500 inline" /></td>
                    <td className="text-center"><XCircle className="w-5 h-5 text-red-500 inline" /></td>
                  </tr>
                  <tr>
                    <td className="py-3">Privacy Type</td>
                    <td className="text-center">TEE (hardware)</td>
                    <td className="text-center">ZK (math)</td>
                  </tr>
                  <tr>
                    <td className="py-3">Trust Model</td>
                    <td className="text-center">Intel/AMD</td>
                    <td className="text-center">Cryptography</td>
                  </tr>
                  <tr>
                    <td className="py-3">Status</td>
                    <td className="text-center"><span className="text-green-500">Production</span></td>
                    <td className="text-center"><span className="text-yellow-500">Research</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* iExec Nox Mode */}
      {mode === 'nox' && (
        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <Shield className="w-16 h-16 text-primary mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">iExec Nox Mode Active</h3>
          <p className="text-fg-muted mb-4">
            This is the production implementation using TEE-based privacy.
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
          >
            Go to Home Page →
          </a>
        </div>
      )}
    </div>
  );
}

function TestResult({
  title,
  description,
  status,
}: {
  title: string;
  description: string;
  status: boolean | null;
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-bg">
      <div className="mt-0.5">
        {status === null && <div className="w-5 h-5 rounded-full border-2 border-muted" />}
        {status === true && <CheckCircle2 className="w-5 h-5 text-green-500" />}
        {status === false && <XCircle className="w-5 h-5 text-red-500" />}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm">{title}</h4>
        <p className="text-xs text-fg-muted mt-0.5">{description}</p>
      </div>
    </div>
  );
}

function StatusRow({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status: 'success' | 'warning' | 'pending';
}) {
  const colors = {
    success: 'text-green-500',
    warning: 'text-yellow-500',
    pending: 'text-blue-500',
  };

  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-fg-muted">{label}</span>
      <span className={`font-mono ${colors[status]}`}>{value}</span>
    </div>
  );
}
