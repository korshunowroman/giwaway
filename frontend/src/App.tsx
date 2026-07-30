import { useState, useCallback } from "react";
import { WalletConnect } from "./components/WalletConnect";
import { Landing } from "./components/Landing";
import { RaffleList } from "./components/RaffleList";
import { CreateRaffleWizard } from "./components/CreateRaffleWizard";
import Marketplace from "./components/Marketplace";
import TaskForm from "./components/TaskForm";
import AgentOnboard from "./components/AgentOnboard";
import Dashboard from "./components/Dashboard";
import { useWallet } from "./hooks/useWallet";
import { Ticket, Bot, LayoutDashboard } from "lucide-react";
import { CONTRACT_ADDRESS, EXPLORER_URL, REGISTRY_ADDRESS, ESCROW_ADDRESS } from "./config/giwa";
import type { AgentInfo } from "./components/AgentCard";

type Page = "home" | "create" | "marketplace" | "dashboard";

function App() {
  const { address, isConnected } = useWallet();
  const [page, setPage] = useState<Page>("home");
  const [, setRefresh] = useState(0);
  const refresh = useCallback(() => setRefresh((k) => k + 1), []);

  // Agent modals
  const [selectedAgent, setSelectedAgent] = useState<AgentInfo | null>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showOnboard, setShowOnboard] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  const navItems: { key: Page; label: string; icon: typeof Ticket }[] = [
    { key: "home", label: "Raffle", icon: Ticket },
    { key: "marketplace", label: "AgentPay", icon: Bot },
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0a0a0f]/80 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Ticket className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold">GIWA Way</span>
            </div>
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setPage(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    page === key ? "bg-white/10 text-white" : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {page === "home" && (
              <button
                onClick={() => setPage("create")}
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all"
              >
                Launch Raffle
              </button>
            )}
            {page === "marketplace" && (
              <button
                onClick={() => setShowOnboard(true)}
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all"
              >
                + Register Agent
              </button>
            )}
            <button
              onClick={() => setShowDashboard(true)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
              title="Dashboard"
            >
              <LayoutDashboard className="w-5 h-5" />
            </button>
            <WalletConnect />
          </div>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden backdrop-blur-xl bg-[#0a0a0f]/90 border-t border-white/10">
        <div className="flex items-center justify-around py-2">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-lg text-xs transition-colors ${
                page === key ? "text-purple-400" : "text-gray-500"
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Pages */}
      {page === "create" ? (
        <CreateRaffleWizard isConnected={isConnected} address={address} onSuccess={() => { refresh(); setPage("home"); }} onClose={() => setPage("home")} />
      ) : page === "marketplace" ? (
        <div className="pt-16 pb-20 md:pb-0">
          <Marketplace onCreateTask={(agent: AgentInfo) => { setSelectedAgent(agent); setShowTaskForm(true); }} />
        </div>
      ) : (
        <div className="pb-20 md:pb-0">
          <Landing onLaunchRaffle={() => setPage("create")} onBrowseAgents={() => setPage("marketplace")} />
          <RaffleList />
        </div>
      )}

      {/* Modals */}
      {showTaskForm && selectedAgent && (
        <TaskForm agent={selectedAgent} onClose={() => setShowTaskForm(false)} />
      )}
      {showOnboard && (
        <AgentOnboard onClose={() => setShowOnboard(false)} />
      )}
      <Dashboard isOpen={showDashboard} onClose={() => setShowDashboard(false)} />

      {/* Footer */}
      <footer className="border-t border-white/[0.06] mt-12 hidden md:block">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-gray-500">
            GIWA Way - Raffle & AgentPay Platform | GASOK Accelerator
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <a href={`${EXPLORER_URL}/address/${CONTRACT_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">Raffle Contract</a>
            <span>|</span>
            <a href={`${EXPLORER_URL}/address/${REGISTRY_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">Registry</a>
            <span>|</span>
            <a href={`${EXPLORER_URL}/address/${ESCROW_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">Escrow</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
