import { useState, useEffect } from "react";

const CHAIN_ID = 91342;

export function useWallet() {
  const [address, setAddress] = useState<`0x${string}` | null>(null);
  const [balance, setBalance] = useState<bigint>(BigInt(0));
  const [isConnecting, setIsConnecting] = useState(false);

  const connect = async () => {
    if (!window.ethereum) { window.open("https://metamask.io/download/", "_blank"); return; }
    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" }) as string[];
      setAddress(accounts[0] as `0x${string}`);
      const chain = await window.ethereum.request({ method: "eth_chainId" });
      if (parseInt(chain as string, 16) !== CHAIN_ID) await switchChain();
    } catch (e) { console.error(e); }
    setIsConnecting(false);
  };

  const switchChain = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: `0x${CHAIN_ID.toString(16)}` }] });
    } catch {
      await window.ethereum.request({ method: "wallet_addEthereumChain", params: [{ chainId: `0x${CHAIN_ID.toString(16)}`, chainName: "GIWA Sepolia", rpcUrls: ["https://sepolia-rpc.giwa.io"], nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 }, blockExplorerUrls: ["https://sepolia-explorer.giwa.io"] }] });
    }
  };

  const disconnect = () => { setAddress(null); setBalance(BigInt(0)); };

  const refreshBalance = async () => {
    if (!address || !window.ethereum) return;
    try { const b = await window.ethereum.request({ method: "eth_getBalance", params: [address, "latest"] }); setBalance(BigInt(b as string)); } catch {}
  };

  useEffect(() => {
    if (!window.ethereum) return;
    const h = (...a: unknown[]) => { const acc = a[0] as string[]; if (!acc.length) disconnect(); else setAddress(acc[0] as `0x${string}`); };
    window.ethereum.on("accountsChanged", h);
    window.ethereum.on("chainChanged", () => window.location.reload());
    window.ethereum.request({ method: "eth_accounts" }).then((r: unknown) => { const a = r as string[]; if (a.length) setAddress(a[0] as `0x${string}`); });
    return () => { window.ethereum?.removeListener("accountsChanged", h); };
  }, []);

  useEffect(() => { refreshBalance(); const i = setInterval(refreshBalance, 15000); return () => clearInterval(i); }, [address]);

  return { address, balance, isConnecting, connect, disconnect, isConnected: !!address };
}

declare global { interface Window { ethereum?: { request: (a: { method: string; params?: unknown[] }) => Promise<unknown>; on: (e: string, h: (...a: unknown[]) => void) => void; removeListener: (e: string, h: (...a: unknown[]) => void) => void; }; } }
