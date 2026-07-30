import { defineChain } from "viem";

export const giwaSepolia = defineChain({
  id: 91342,
  name: "GIWA Sepolia",
  nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: ["https://sepolia-rpc.giwa.io"] } },
  blockExplorers: { default: { name: "GIWA Explorer", url: "https://sepolia-explorer.giwa.io" } },
});

export const CONTRACT_ADDRESS = "0x05c28FCa14E2d8fc014a79186130c5668f46f9e3" as const;
export const EXPLORER_URL = "https://sepolia-explorer.giwa.io";
export function getExplorerTxUrl(txHash: string) { return `${EXPLORER_URL}/tx/${txHash}`; }
