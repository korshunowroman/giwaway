import { defineChain } from "viem";

export const giwaSepolia = defineChain({
  id: 91342,
  name: "GIWA Sepolia",
  nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: ["https://sepolia-rpc.giwa.io"] } },
  blockExplorers: { default: { name: "GIWA Explorer", url: "https://sepolia-explorer.giwa.io" } },
});

// GiwaRaffle
export const CONTRACT_ADDRESS = "0xF432a7725091C331C38912FB0e1Eaa0434e46102" as const;

// AgentPay
export const REGISTRY_ADDRESS = "0x4F14CD08713c2dc31bBAFeA347eF26391f065f73" as const;
export const ESCROW_ADDRESS = "0xaa36f54aEd2f5AF6b0456622b7b3EdF8Bf4B9Eb6" as const;

export const EXPLORER_URL = "https://sepolia-explorer.giwa.io";
export function getExplorerTxUrl(txHash: string) { return `${EXPLORER_URL}/tx/${txHash}`; }
