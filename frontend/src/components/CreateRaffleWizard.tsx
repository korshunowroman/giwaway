import { useState } from "react";
import { Sparkles, Image, Clock, Trophy, Users, ChevronRight, ChevronLeft, Check, Loader2, ExternalLink } from "lucide-react";
import { giwaSepolia, CONTRACT_ADDRESS, getExplorerTxUrl } from "../config/giwa";
import { RAFFLE_ABI } from "../hooks/useContracts";
import { createWalletClient, custom, parseEther } from "viem";

interface Props {
  isConnected: boolean;
  address: `0x${string}` | null;
  onSuccess?: () => void;
  onClose?: () => void;
}

const STEPS = [
  { id: 1, label: "Details", icon: Sparkles },
  { id: 2, label: "Image", icon: Image },
  { id: 3, label: "Timing", icon: Clock },
  { id: 4, label: "Prize", icon: Trophy },
  { id: 5, label: "Launch", icon: Users },
];

const CATEGORIES = [
  { id: "crypto", label: "Crypto / DeFi", emoji: "💰" },
  { id: "nft", label: "NFT / Art", emoji: "🎨" },
  { id: "community", label: "Community", emoji: "👥" },
  { id: "gaming", label: "Gaming", emoji: "🎮" },
  { id: "tech", label: "Tech / AI", emoji: "🤖" },
  { id: "other", label: "Other", emoji: "🎁" },
];

export function CreateRaffleWizard({ isConnected, address, onSuccess, onClose }: Props) {
  const [step, setStep] = useState(1);

  // Step 1: Details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("crypto");
  const [tags, setTags] = useState("");

  // Step 2: Image
  const [imageUrl, setImageUrl] = useState("");
  const [useDefault, setUseDefault] = useState(true);

  // Step 3: Timing
  const [durationDays, setDurationDays] = useState("3");

  // Step 4: Prize
  const [prizeAmount, setPrizeAmount] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [entryFee, setEntryFee] = useState("");

  // Step 5: Deploy
  const [deploying, setDeploying] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [deployed, setDeployed] = useState(false);

  const canNext = (): boolean => {
    switch (step) {
      case 1: return title.trim().length >= 3 && description.trim().length >= 10;
      case 2: return useDefault || imageUrl.trim().length > 5;
      case 3: return parseInt(durationDays) >= 1;
      case 4: return prizeAmount.trim().length > 0 && parseFloat(prizeAmount) > 0;
      case 5: return true;
      default: return false;
    }
  };

  const handleDeploy = async () => {
    if (!window.ethereum || !address) return;
    setDeploying(true);
    try {
      const prizeWei = parseEther(prizeAmount || "0");
      const feeWei = isFree ? 0n : parseEther(entryFee || "0");
      const dur = BigInt(parseInt(durationDays) * 86400);
      const imgUrl = useDefault ? `https://placehold.co/800x400/6d28d9/ffffff?text=${encodeURIComponent(title)}` : imageUrl;

      const client = createWalletClient({ chain: giwaSepolia, transport: custom(window.ethereum) });
      const hash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        abi: RAFFLE_ABI,
        functionName: "createRaffle",
        account: address,
        args: [title, `${description}\n\nCategory: ${category}\nTags: ${tags}`, imgUrl, dur, prizeWei, "0x0000000000000000000000000000000000000000", feeWei],
        value: prizeWei,
      });

      setTxHash(hash);
      setDeployed(true);
      onSuccess?.();
    } catch (err: any) {
      alert(`Failed: ${err?.shortMessage || err?.message || err}`);
    }
    setDeploying(false);
  };

  if (!isConnected) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
      <div className="text-center p-10 rounded-2xl bg-white/5 border border-white/10 max-w-md">
        <Sparkles className="w-12 h-12 text-purple-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-3">Create a Raffle</h2>
        <p className="text-gray-400 mb-6">Connect your wallet to create a new raffle on GIWA Chain.</p>
        <p className="text-sm text-gray-600">Use the "Connect Wallet" button in the navigation bar.</p>
      </div>
    </div>
  );

  const stepContent = () => {
    switch (step) {
      case 1: return (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Raffle Details</h3>
            <p className="text-gray-500 text-sm">Give your raffle a catchy name and description.</p>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. GIWA Community Mega Giveaway" maxLength={100}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50" />
            <div className="text-right text-xs text-gray-600 mt-1">{title.length}/100</div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Description *</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what participants can win and any rules..." rows={4} maxLength={500}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 resize-none" />
            <div className="text-right text-xs text-gray-600 mt-1">{description.length}/500</div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((c) => (
                <button key={c.id} onClick={() => setCategory(c.id)}
                  className={`p-3 rounded-xl text-sm text-center transition border ${category === c.id ? "bg-purple-600/20 border-purple-500/50 text-purple-300" : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"}`}>
                  <div className="text-xl mb-1">{c.emoji}</div>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1.5">Tags (comma-separated)</label>
            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="giveaway, crypto, community"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50" />
          </div>
        </div>
      );

      case 2: return (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Cover Image</h3>
            <p className="text-gray-500 text-sm">Add a banner image for your raffle.</p>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setUseDefault(true)} className={`flex-1 py-3 rounded-xl text-sm font-medium transition ${useDefault ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400 border border-white/10"}`}>
              Auto-generate
            </button>
            <button onClick={() => setUseDefault(false)} className={`flex-1 py-3 rounded-xl text-sm font-medium transition ${!useDefault ? "bg-purple-600 text-white" : "bg-white/5 text-gray-400 border border-white/10"}`}>
              Custom URL
            </button>
          </div>
          {useDefault ? (
            <div className="rounded-2xl overflow-hidden border border-white/10">
              <img src={`https://placehold.co/800x300/6d28d9/ffffff?text=${encodeURIComponent(title || "Your Raffle")}`} alt="Preview" className="w-full h-48 object-cover" />
              <div className="p-3 bg-white/5 text-sm text-gray-400">Auto-generated banner from your raffle title</div>
            </div>
          ) : (
            <div className="space-y-3">
              <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://example.com/raffle-banner.png"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50" />
              {imageUrl && (
                <div className="rounded-2xl overflow-hidden border border-white/10">
                  <img src={imageUrl} alt="Preview" className="w-full h-48 object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/800x300/1a1a2e/ff4444?text=Image+Error"; }} />
                </div>
              )}
              <p className="text-xs text-gray-600">Supports any public image URL (PNG, JPG, GIF, WebP)</p>
            </div>
          )}
        </div>
      );

      case 3: return (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Timing</h3>
            <p className="text-gray-500 text-sm">Set how long the raffle accepts entries.</p>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Duration</label>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {["1", "3", "7", "14", "30", "60", "90", "365"].map((d) => (
                <button key={d} onClick={() => setDurationDays(d)}
                  className={`py-3 rounded-xl text-sm font-medium transition border ${durationDays === d ? "bg-purple-600/20 border-purple-500/50 text-purple-300" : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"}`}>
                  {parseInt(d) === 1 ? "1 day" : d === "365" ? "1 year" : `${d} days`}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-400">Or enter custom:</label>
              <input type="number" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} min="1" max="365"
                className="w-24 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-purple-500/50 text-center" />
              <span className="text-sm text-gray-500">days</span>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
            <div className="flex items-center gap-2 text-purple-300 text-sm">
              <Clock className="w-4 h-4" />
              <span>Raffle will run for <strong>{parseInt(durationDays) || 0} day{(parseInt(durationDays) || 0) !== 1 ? "s" : ""}</strong></span>
            </div>
            <p className="text-xs text-gray-500 mt-1">After it ends, you will need to commit a secret and reveal the winner.</p>
          </div>
        </div>
      );

      case 4: return (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Prize & Entry</h3>
            <p className="text-gray-500 text-sm">Set the prize pool and whether entry is free or paid.</p>
          </div>
          <div className="p-5 rounded-xl bg-white/5 border border-white/10">
            <label className="block text-sm text-gray-400 mb-2">Prize Amount (ETH) *</label>
            <div className="relative">
              <input type="text" value={prizeAmount} onChange={(e) => setPrizeAmount(e.target.value)} placeholder="0.1"
                className="w-full px-4 py-4 rounded-xl bg-white/5 border border-white/10 text-white text-2xl font-bold placeholder-gray-700 focus:outline-none focus:border-purple-500/50" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">ETH</span>
            </div>
            <div className="mt-3 text-sm text-gray-500">
              Platform fee: <span className="text-purple-400">2.5%</span> (deducted from prize upon claim)
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Entry Fee</label>
            <div className="flex gap-2 mb-3">
              <button onClick={() => setIsFree(true)} className={`flex-1 py-3 rounded-xl text-sm font-medium transition border ${isFree ? "bg-green-600/20 border-green-500/50 text-green-300" : "bg-white/5 border-white/10 text-gray-400"}`}>
                Free Entry
              </button>
              <button onClick={() => setIsFree(false)} className={`flex-1 py-3 rounded-xl text-sm font-medium transition border ${!isFree ? "bg-blue-600/20 border-blue-500/50 text-blue-300" : "bg-white/5 border-white/10 text-gray-400"}`}>
                Paid Entry
              </button>
            </div>
            {!isFree && (
              <div>
                <input type="text" value={entryFee} onChange={(e) => setEntryFee(e.target.value)} placeholder="0.001"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50" />
                <p className="text-xs text-gray-600 mt-1">Entry fees are refunded if the raffle is cancelled.</p>
              </div>
            )}
          </div>
        </div>
      );

      case 5: return (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-white mb-1">Review & Launch</h3>
            <p className="text-gray-500 text-sm">Review your raffle details and deploy to GIWA Chain.</p>
          </div>
          {!deployed ? (
            <>
              <div className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Title</span><span className="text-white font-medium">{title}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Category</span><span className="text-white">{CATEGORIES.find(c => c.id === category)?.emoji} {CATEGORIES.find(c => c.id === category)?.label}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Duration</span><span className="text-white">{durationDays} day{(parseInt(durationDays)||0) !== 1 ? "s" : ""}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Prize</span><span className="text-purple-400 font-bold">{prizeAmount} ETH</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Entry</span><span className={isFree ? "text-green-400" : "text-white"}>{isFree ? "Free" : `${entryFee} ETH`}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Network</span><span className="text-blue-400">GIWA Sepolia</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Platform Fee</span><span className="text-gray-400">2.5%</span></div>
              </div>
              <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                <p className="text-sm text-yellow-300">You will need to deposit <strong>{prizeAmount} ETH</strong> as the prize. This amount will be locked in the smart contract.</p>
              </div>
              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-sm">
                <p className="text-gray-400">After the raffle ends, you will need to:</p>
                <ol className="mt-2 space-y-1 text-purple-300">
                  <li>1. Commit a secret hash (on-chain)</li>
                  <li>2. Wait ~5 seconds for block finalization</li>
                  <li>3. Reveal the secret to pick the winner</li>
                </ol>
              </div>
              <button onClick={handleDeploy} disabled={deploying || !canNext()}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-lg hover:from-purple-500 hover:to-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                {deploying ? <><Loader2 className="w-5 h-5 animate-spin" /> Deploying...</> : <><Trophy className="w-5 h-5" /> Launch Raffle & Deposit {prizeAmount} ETH</>}
              </button>
            </>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Raffle Deployed!</h3>
              <p className="text-gray-400 mb-4">Your raffle is now live on GIWA Chain.</p>
              {txHash && (
                <a href={getExplorerTxUrl(txHash)} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-400 text-sm hover:bg-purple-500/30 transition">
                  <ExternalLink className="w-4 h-4" /> View on GIWA Explorer
                </a>
              )}
              <div className="mt-6 flex gap-3 justify-center">
                <button onClick={onClose} className="px-6 py-2.5 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition">Back to Raffles</button>
              </div>
            </div>
          )}
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] pt-20 pb-16">
      <div className="max-w-3xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Create Raffle</h1>
            <p className="text-gray-500 text-sm mt-1">Step {step} of {STEPS.length}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition text-sm">Cancel</button>
        </div>

        {/* Progress bar */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-2">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <div className={`flex items-center gap-1.5 ${step >= s.id ? "text-purple-400" : "text-gray-600"}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step > s.id ? "bg-green-500/20 text-green-400" : step === s.id ? "bg-purple-600 text-white" : "bg-white/5 text-gray-600"}`}>
                    {step > s.id ? <Check className="w-4 h-4" /> : s.id}
                  </div>
                  <span className="hidden md:inline text-xs">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`w-8 md:w-12 h-0.5 mx-1 ${step > s.id ? "bg-purple-500" : "bg-white/10"}`} />}
              </div>
            ))}
          </div>
          <div className="h-1 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all duration-300" style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </div>
        </div>

        {/* Content card */}
        <div className="p-8 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm">
          {stepContent()}
        </div>

        {/* Navigation */}
        {step < 5 && (
          <div className="flex items-center justify-between mt-6">
            <button onClick={() => setStep(step - 1)} disabled={step === 1}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-gray-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            <button onClick={() => setStep(step + 1)} disabled={!canNext()}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium hover:from-purple-500 hover:to-blue-500 transition disabled:opacity-30 disabled:cursor-not-allowed">
              {step === 4 ? "Review" : "Next"} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
