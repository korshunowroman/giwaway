import { Clock, Users, Trophy, ExternalLink } from "lucide-react";
import { CONTRACT_ADDRESS, EXPLORER_URL } from "../config/giwa";

interface Props {
  id: number; title: string; description: string; endTime: number;
  prizeAmount: string; entryFee: string; participantCount: number; state: string;
  winner?: string; onEnter?: (id: number) => void; onClaim?: (id: number) => void;
  hasEntered?: boolean; isConnected?: boolean; isWinner?: boolean;
}

export function RaffleCard({ id, title, description, endTime, prizeAmount, entryFee, participantCount, state, winner, onEnter, hasEntered, isConnected, isWinner }: Props) {
  const now = Math.floor(Date.now() / 1000);
  const tl = Math.max(0, endTime - now);
  const d = Math.floor(tl/86400), h = Math.floor((tl%86400)/3600), m = Math.floor((tl%3600)/60);
  const timeStr = d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
  const isActive = state === "Open" && tl > 0;
  const isCompleted = state === "Completed";
  const isDrawing = state === "Drawing";
  const sc = isActive ? "bg-green-500/20 text-green-400 border-green-500/30" : isCompleted ? "bg-purple-500/20 text-purple-400 border-purple-500/30" : isDrawing ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" : "bg-red-500/20 text-red-400 border-red-500/30";

  return (
    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2"><Trophy className="w-5 h-5 text-purple-400" /><span className="text-sm text-gray-500">#{id}</span></div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${sc}`}>{state}</span>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-gray-400 text-sm mb-4 flex-1">{description}</p>
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="p-3 rounded-xl bg-white/5 text-center"><Trophy className="w-4 h-4 text-purple-400 mx-auto mb-1" /><div className="text-sm font-semibold text-white">{prizeAmount}</div><div className="text-xs text-gray-500">Prize</div></div>
        <div className="p-3 rounded-xl bg-white/5 text-center"><Clock className="w-4 h-4 text-blue-400 mx-auto mb-1" /><div className="text-sm font-semibold text-white">{isActive ? timeStr : isCompleted ? "Ended" : "-"}</div><div className="text-xs text-gray-500">{isActive ? "Left" : "Status"}</div></div>
        <div className="p-3 rounded-xl bg-white/5 text-center"><Users className="w-4 h-4 text-green-400 mx-auto mb-1" /><div className="text-sm font-semibold text-white">{participantCount}</div><div className="text-xs text-gray-500">Entered</div></div>
      </div>
      <div className="flex items-center justify-between text-sm mb-4">
        <span className="text-gray-500">Entry:</span>
        <span className={entryFee === "Free" ? "text-green-400 font-medium" : "text-white"}>{entryFee}</span>
      </div>
      {isCompleted && winner && (
        <div className="mb-4 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
          <div className="text-xs text-gray-500 mb-1">Winner</div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-purple-300 font-mono">{winner.slice(0,8)}...{winner.slice(-6)}</span>
            <a href={`${EXPLORER_URL}/address/${winner}`} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300"><ExternalLink className="w-3 h-3" /></a>
          </div>
        </div>
      )}
      {isActive && (
        <button onClick={() => onEnter?.(id)} disabled={!isConnected || hasEntered}
          className={`w-full py-3 rounded-xl font-semibold transition ${hasEntered ? "bg-white/5 text-gray-500 cursor-not-allowed" : isConnected ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-500 hover:to-blue-500" : "bg-white/10 text-gray-400 cursor-not-allowed"}`}>
          {hasEntered ? "You Entered" : isConnected ? "Enter Raffle" : "Connect Wallet to Enter"}
        </button>
      )}
      {isCompleted && isWinner && (
        <button onClick={() => onEnter?.(id)} className="w-full py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold hover:from-green-500 hover:to-emerald-500 transition">Claim Prize</button>
      )}
      <a href={`${EXPLORER_URL}/address/${CONTRACT_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="mt-3 text-xs text-gray-600 hover:text-gray-400 transition flex items-center gap-1 justify-center">
        <ExternalLink className="w-3 h-3" /> View on GIWA Explorer
      </a>
    </div>
  );
}
