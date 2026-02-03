export interface WalletData {
  address: string;
  balance: number;
  balanceUsd: number;
  portfolioValue: number;
  portfolioValueWithoutUsdc: number;
  totalValue: number;
  joinedDate: string;
  changeToday: number;
  changePercent: number;
}

export interface ChartDataPoint {
  timestamp: number;
  date: string;
  value: number;
  balanceEth: number;
}

export interface ProfitLossData {
  currentValue: number;
  changeAmount: number;
  changePercent: number;
  period: string;
  chartData: ChartDataPoint[];
}

export type TimeFilter = "1H" | "6H" | "1D" | "1W" | "1M" | "All";

export interface TokenBalance {
  symbol: string;
  name: string;
  balance: number;
  balanceUsd: number;
  contractAddress: string;
  price: number;
}

export interface TransactionResult {
  success: boolean;
  hash?: string;
  error?: string;
  explorerUrl?: string;
}

export interface RefreshResult {
  success: boolean;
  previousBalance?: number;
  currentBalance?: number;
  balanceChange?: number;
  txHash?: string;
  explorerUrl?: string;
  message?: string;
  error?: string;
}

export interface WalletSnapshot {
  address: string;
  balanceEth: number;
  balanceWei: bigint;
  balanceUsd: number;
  ethPrice: number;
  updatedAt: number;
  cached: boolean;
}

export interface WalletSnapshotResult {
  success: boolean;
  data?: WalletSnapshot;
  error?: string;
}

export interface ChartData {
  points: ChartDataPoint[];
  currentValue: number;
  changeAmount: number;
  changePercent: number;
  period: string;
  valueType: "usd" | "eth";
}

export interface ChartDataResult {
  success: boolean;
  data?: ChartData;
  error?: string;
}

export interface WithdrawRequest {
  to: string;
  amountEth: string;
  publicKey: string;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  publicKey: string;
}

export interface EtherscanTransaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  timeStamp: string;
  gasPrice: string;
  gasUsed: string;
}

export interface EtherscanTokenTx {
  hash: string;
  from: string;
  to: string;
  value: string;
  tokenSymbol: string;
  tokenName: string;
  tokenDecimal: string;
  timeStamp: string;
}
