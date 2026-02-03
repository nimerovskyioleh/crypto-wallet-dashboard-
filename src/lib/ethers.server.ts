import { ethers } from "ethers";

const RPC_URL = process.env.RPC_URL || "";
const PRIVATE_KEY = process.env.WALLET_PRIVATE_KEY || "";
const CHAIN_ID = Number(
  process.env.CHAIN_ID || process.env.NEXT_PUBLIC_CHAIN_ID || "11155111",
);

let providerInstance: ethers.JsonRpcProvider | null = null;
let providerError = false;

export function getProvider(): ethers.JsonRpcProvider {
  if (providerInstance) {
    return providerInstance;
  }

  if (!RPC_URL || RPC_URL.includes("your_") || providerError) {
    providerError = true;
    throw new Error(
      "RPC provider not configured. Please set RPC_URL in .env.local",
    );
  }

  try {
    providerInstance = new ethers.JsonRpcProvider(
      RPC_URL,
      {
        chainId: CHAIN_ID,
        name: CHAIN_ID === 11155111 ? "sepolia" : "mainnet",
      },
      {
        staticNetwork: true,
      },
    );
    return providerInstance;
  } catch {
    providerError = true;
    throw new Error("Failed to create RPC provider");
  }
}

export function getWallet(): ethers.Wallet {
  if (!PRIVATE_KEY) {
    throw new Error("Wallet private key not configured");
  }

  const provider = getProvider();
  return new ethers.Wallet(PRIVATE_KEY, provider);
}

export function getWalletAddress(): string {
  return process.env.NEXT_PUBLIC_WALLET_ADDRESS || "";
}

export function isProviderConfigured(): boolean {
  return Boolean(RPC_URL && !providerError);
}

export function isWalletConfigured(): boolean {
  return Boolean(PRIVATE_KEY && process.env.NEXT_PUBLIC_WALLET_ADDRESS);
}

export function resetProvider(): void {
  providerInstance = null;
  providerError = false;
}

export function getChainId(): number {
  return CHAIN_ID;
}

export function getEtherscanBaseUrl(): string {
  if (CHAIN_ID === 11155111) {
    return "https://sepolia.etherscan.io";
  }
  return "https://etherscan.io";
}

export function buildTxUrl(txHash: string): string {
  return `${getEtherscanBaseUrl()}/tx/${txHash}`;
}

export function buildAddressUrl(address: string): string {
  return `${getEtherscanBaseUrl()}/address/${address}`;
}
