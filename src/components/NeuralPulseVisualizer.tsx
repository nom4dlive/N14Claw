import React from 'react';
import { motion } from 'motion/react';
import { Activity } from 'lucide-react';

interface NeuralPulseVisualizerProps {
  isLive: boolean;
  isRecording: boolean;
  intensity?: number;
  audioData?: Uint8Array;
}

export const NeuralPulseVisualizer: React.FC<NeuralPulseVisualizerProps> = ({ isLive, isRecording, intensity = 0.5, audioData }) => {
  if (!isLive) return null;

  // Use audioData if available, otherwise fallback to random for recording state
  const bars = audioData && audioData.length > 0 
    ? Array.from(audioData).slice(0, 24) 
    : [...Array(24)].map(() => (isRecording ? Math.random() * 255 : 0));

  return (
    <div className="relative w-full h-32 flex items-center justify-center overflow-hidden rounded-2xl bg-emerald-500/5 border border-emerald-500/20 backdrop-blur-xl">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/40 via-transparent to-transparent animate-pulse" />
      </div>

      <div className="flex items-center gap-1 h-16">
        {bars.map((val, i) => (
          <motion.div
            key={i}
            animate={{ 
              height: Math.max(8, (val / 255) * 64),
              opacity: Math.max(0.3, val / 255)
            }}
            transition={{ 
              type: "spring",
              stiffness: 300,
              damping: 30
            }}
            className="w-1.5 bg-emerald-500 rounded-full"
          />
        ))}
      </div>

      <div className="absolute bottom-3 left-4 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">Neural Pulse Active</span>
      </div>

      <div className="absolute top-3 right-4 flex items-center gap-2 text-white/20">
        <Activity size={12} />
        <span className="text-[9px] font-mono uppercase tracking-widest">Intensity: {(intensity * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
};
