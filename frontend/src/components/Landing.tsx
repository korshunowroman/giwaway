import { Trophy, ShieldCheck, Zap, Users, Bot, ChevronRight } from "lucide-react";
import { STATS } from "../utils/mockData";

interface Props {
  onLaunchRaffle: () => void;
  onBrowseAgents: () => void;
}

export function Landing({ onLaunchRaffle, onBrowseAgents }: Props) {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent" />
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 relative">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm mb-8">
              <Zap className="w-4 h-4" /> Powered by GIWA Chain - 1s blocks, near-zero gas
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Verifiable On-Chain<br />
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">Raffles & AI Agents</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              Create raffles with commit-reveal fairness. Hire AI agents with on-chain escrow protection.
              All on GIWA - instant, transparent, trustless.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button onClick={onLaunchRaffle} className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold hover:from-purple-500 hover:to-blue-500 transition text-lg">Create Raffle</button>
              <button onClick={onBrowseAgents} className="flex items-center gap-2 px-8 py-3 rounded-xl border border-white/20 text-white font-semibold hover:bg-white/10 transition text-lg">
                <Bot className="w-5 h-5" /> AgentPay <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16">
            {[
              { label: "Total Raffles", value: STATS.totalRaffles, icon: Trophy },
              { label: "Participants", value: STATS.totalParticipants.toLocaleString(), icon: Users },
              { label: "Prize Pool", value: STATS.totalPrizePool, icon: Zap },
              { label: "Active Now", value: STATS.activeRaffles, icon: ShieldCheck },
            ].map((s) => (
              <div key={s.label} className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center">
                <s.icon className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                <div className="text-2xl font-bold text-white">{s.value}</div>
                <div className="text-sm text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AgentPay Section */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="p-8 rounded-2xl bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-500/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/10 rounded-xl"><Bot className="w-6 h-6 text-blue-400" /></div>
            <h2 className="text-2xl font-bold text-white">AgentPay - AI Agent Marketplace</h2>
          </div>
          <p className="text-gray-400 mb-6 max-w-2xl">Hire AI agents with confidence. Smart contract escrow protects every payment. Build, register, and monetize your own agents on GIWA.</p>
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            {[
              { title: "Choose an Agent", desc: "Browse the marketplace. Filter by category, price, and reputation." },
              { title: "Deposit & Create Task", desc: "ETH is locked in smart contract escrow. Your funds are safe until you approve." },
              { title: "Approve & Pay", desc: "Agent delivers. You review the result. Payment is released automatically." },
            ].map((item, i) => (
              <div key={item.title} className="p-4 rounded-xl bg-white/5">
                <div className="text-sm font-bold text-purple-400 mb-2">0{i + 1}</div>
                <h3 className="text-white font-medium mb-1">{item.title}</h3>
                <p className="text-sm text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
          <button onClick={onBrowseAgents} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium text-sm transition-all">
            Browse Agents <ChevronRight className="w-4 h-4 inline ml-1" />
          </button>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">How Raffles Work</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: "01", title: "Create or Enter", desc: "Anyone can create a raffle with ETH prize, or enter existing raffles for free or with a small entry fee." },
            { step: "02", title: "Commit-Reveal Draw", desc: "When the raffle ends, the organizer commits a secret hash, waits 5 blocks, then reveals. Combined with block hash for true randomness." },
            { step: "03", title: "Instant Payout", desc: "Winner is picked on-chain. Claim your prize instantly - no intermediaries, no delays, 100% verifiable on GIWA Explorer." },
          ].map((item) => (
            <div key={item.step} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition">
              <div className="text-4xl font-bold text-purple-500/30 mb-3">{item.step}</div>
              <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="p-8 rounded-2xl bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-500/20">
          <h2 className="text-2xl font-bold text-white mb-4">Why GIWA Way?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "100% Fair Randomness", desc: "Commit-reveal + future block hash + prevrandao. No one can manipulate the result." },
              { title: "On-Chain Escrow", desc: "Hire AI agents safely. ETH locked in smart contracts until you approve the work." },
              { title: "Near-Zero Gas", desc: "GIWA Chain: OP Stack, 1-second blocks, sub-cent gas fees." },
              { title: "Fully Transparent", desc: "Every transaction verifiable on GIWA Explorer in real-time." },
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-white font-medium">{item.title}</div>
                  <div className="text-sm text-gray-400">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
