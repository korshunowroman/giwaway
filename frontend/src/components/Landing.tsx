import { Trophy, ShieldCheck, Zap, Users } from "lucide-react";
import { STATS } from "../utils/mockData";

export function Landing() {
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
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">Raffles</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              Create, enter and win raffles with 100% transparent results.
              Commit-reveal randomness. Instant payouts. No trust required.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="#raffles" className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold hover:from-purple-500 hover:to-blue-500 transition text-lg">Browse Raffles</a>
              <a href="#create" className="px-8 py-3 rounded-xl border border-white/20 text-white font-semibold hover:bg-white/10 transition text-lg">Create Raffle</a>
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

      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">How It Works</h2>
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
          <h2 className="text-2xl font-bold text-white mb-4">Why GIWA Raffle?</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "100% Fair Randomness", desc: "Commit-reveal + future block hash + prevrandao. No one can manipulate the result." },
              { title: "Near-Zero Gas", desc: "GIWA Chain: OP Stack, 1-second blocks, sub-cent gas fees. Entry costs almost nothing." },
              { title: "Instant Payouts", desc: "No 30-day waits. Winner claims the prize directly from the smart contract in one tx." },
              { title: "Fully Transparent", desc: "Every entry, every draw, every payout is on-chain. Verify on GIWA Explorer in real-time." },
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
