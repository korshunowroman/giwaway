import { useState, useCallback } from "react";
import { WalletConnect } from "./components/WalletConnect";
import { Landing } from "./components/Landing";
import { RaffleList } from "./components/RaffleList";
import { CreateRaffleWizard } from "./components/CreateRaffleWizard";
import { useWallet } from "./hooks/useWallet";
import { Ticket } from "lucide-react";

type Page = "home" | "create";

function App() {
  const { address, isConnected } = useWallet();
  const [page, setPage] = useState<Page>("home");
  const [, setRefresh] = useState(0);
  const refresh = useCallback(() => setRefresh((k) => k + 1), []);

  if (page === "create") {
    return (
      <div className="min-h-screen bg-[#0a0a0f] text-white">
        <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/80 border-b border-white/10">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center"><Ticket className="w-5 h-5 text-white" /></div>
              <span className="text-lg font-bold">GIWA Raffle</span>
            </div>
            <WalletConnect />
          </div>
        </nav>
        <CreateRaffleWizard isConnected={isConnected} address={address} onSuccess={() => { refresh(); }} onClose={() => setPage("home")} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/80 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center"><Ticket className="w-5 h-5 text-white" /></div>
            <span className="text-lg font-bold text-white">GIWA Raffle</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">Testnet</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-400">
            <a href="#raffles" className="hover:text-white transition">Raffles</a>
            <a href="https://sepolia-explorer.giwa.io" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">Explorer</a>
            <a href="https://faucet.giwa.io" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">Faucet</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setPage("create")} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium text-sm hover:from-purple-500 hover:to-blue-500 transition">
              Launch Raffle
            </button>
            <WalletConnect />
          </div>
        </div>
      </nav>
      <main className="pt-16">
        <Landing />
        <RaffleList onCreateClick={() => setPage("create")} />
      </main>
      <footer className="border-t border-white/10 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-600">
          <p>GIWA Raffle - Verifiable on-chain raffles powered by GIWA Chain</p>
          <p className="mt-1">Contract: <a href="https://sepolia-explorer.giwa.io/address/0xF432a7725091C331C38912FB0e1Eaa0434e46102" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">0xF432a7725091C331C38912FB0e1Eaa0434e46102</a></p>
        </div>
      </footer>
    </div>
  );
}

export default App;
