import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export type Witnesses<PS> = {
  createCommitment(context: __compactRuntime.WitnessContext<Ledger, PS>,
                   amount_0: bigint,
                   secret_0: Uint8Array): [PS, Uint8Array];
}

export type ImpureCircuits<PS> = {
  createDirectIntent(context: __compactRuntime.CircuitContext<PS>,
                     _maker_0: Uint8Array,
                     _sellToken_0: Uint8Array,
                     _buyToken_0: Uint8Array,
                     sellAmount_0: bigint,
                     minBuyAmount_0: bigint,
                     secret_0: Uint8Array,
                     _deadline_0: bigint): __compactRuntime.CircuitResults<PS, []>;
  getState(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, bigint>;
  getMaker(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  getSellCommit(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  getMinCommit(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  cancelIntent(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, []>;
}

export type ProvableCircuits<PS> = {
  createDirectIntent(context: __compactRuntime.CircuitContext<PS>,
                     _maker_0: Uint8Array,
                     _sellToken_0: Uint8Array,
                     _buyToken_0: Uint8Array,
                     sellAmount_0: bigint,
                     minBuyAmount_0: bigint,
                     secret_0: Uint8Array,
                     _deadline_0: bigint): __compactRuntime.CircuitResults<PS, []>;
  getState(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, bigint>;
  getMaker(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  getSellCommit(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  getMinCommit(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  cancelIntent(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, []>;
}

export type PureCircuits = {
}

export type Circuits<PS> = {
  createDirectIntent(context: __compactRuntime.CircuitContext<PS>,
                     _maker_0: Uint8Array,
                     _sellToken_0: Uint8Array,
                     _buyToken_0: Uint8Array,
                     sellAmount_0: bigint,
                     minBuyAmount_0: bigint,
                     secret_0: Uint8Array,
                     _deadline_0: bigint): __compactRuntime.CircuitResults<PS, []>;
  getState(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, bigint>;
  getMaker(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  getSellCommit(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  getMinCommit(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, Uint8Array>;
  cancelIntent(context: __compactRuntime.CircuitContext<PS>): __compactRuntime.CircuitResults<PS, []>;
}

export type Ledger = {
  readonly round: bigint;
  readonly currentState: bigint;
  readonly maker: Uint8Array;
  readonly sellToken: Uint8Array;
  readonly buyToken: Uint8Array;
  readonly sellCommit: Uint8Array;
  readonly minCommit: Uint8Array;
  readonly deadline: bigint;
}

export type ContractReferenceLocations = any;

export declare const contractReferenceLocations : ContractReferenceLocations;

export declare class Contract<PS = any, W extends Witnesses<PS> = Witnesses<PS>> {
  witnesses: W;
  circuits: Circuits<PS>;
  impureCircuits: ImpureCircuits<PS>;
  provableCircuits: ProvableCircuits<PS>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<PS>): __compactRuntime.ConstructorResult<PS>;
}

export declare function ledger(state: __compactRuntime.StateValue | __compactRuntime.ChargedState): Ledger;
export declare const pureCircuits: PureCircuits;
