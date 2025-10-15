import { useEffect, useRef, useState } from "react";
import type { Ability } from "@shared/schema";

export function useAbilityAudio(ability: Ability | null, isPlaying: boolean = true) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!ability || !isPlaying || isMuted) return;

    // Create audio context
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioContextRef.current = audioContext;

    // Create gain node for volume control
    const gainNode = audioContext.createGain();
    gainNodeRef.current = gainNode;
    gainNode.connect(audioContext.destination);

    // Get visual effect properties
    const visualEffect = ability.visualEffect as any;
    const pattern = visualEffect?.pattern || "pulse";
    const intensity = visualEffect?.intensity || "medium";

    // Configure audio based on pattern
    const audioConfig = getAudioConfig(pattern, intensity);

    // Create oscillator
    const oscillator = audioContext.createOscillator();
    oscillatorRef.current = oscillator;
    oscillator.type = audioConfig.waveform;
    oscillator.frequency.value = audioConfig.baseFrequency;
    oscillator.connect(gainNode);

    // Set initial volume based on intensity
    gainNode.gain.value = audioConfig.volume;

    // Apply pattern-specific effects and get cleanup function
    const cleanupEffects = applyPatternEffects(oscillator, gainNode, audioConfig, audioContext, pattern);

    // Start oscillator
    oscillator.start();

    return () => {
      // Clean up pattern-specific effects first
      cleanupEffects();
      
      // Then clean up audio nodes
      oscillator.stop();
      oscillator.disconnect();
      gainNode.disconnect();
      audioContext.close();
    };
  }, [ability, isPlaying, isMuted]);

  const toggleMute = () => setIsMuted(!isMuted);

  return { isMuted, toggleMute };
}

function getAudioConfig(pattern: string, intensity: string) {
  const intensityMultiplier = intensity === "low" ? 0.5 : intensity === "high" ? 1.5 : 1;

  const configs: Record<string, any> = {
    pulse: {
      waveform: "sine" as OscillatorType,
      baseFrequency: 220 * intensityMultiplier,
      volume: 0.15,
      modulationRate: 2,
    },
    burst: {
      waveform: "sawtooth" as OscillatorType,
      baseFrequency: 440 * intensityMultiplier,
      volume: 0.2,
      modulationRate: 8,
    },
    spiral: {
      waveform: "triangle" as OscillatorType,
      baseFrequency: 330 * intensityMultiplier,
      volume: 0.12,
      modulationRate: 4,
    },
    wave: {
      waveform: "sine" as OscillatorType,
      baseFrequency: 180 * intensityMultiplier,
      volume: 0.1,
      modulationRate: 1.5,
    },
  };

  return configs[pattern] || configs.pulse;
}

function applyPatternEffects(
  oscillator: OscillatorNode,
  gainNode: GainNode,
  config: any,
  audioContext: AudioContext,
  pattern: string
): () => void {
  const currentTime = audioContext.currentTime;
  const cleanupCallbacks: Array<() => void> = [];

  if (pattern === "pulse") {
    // Pulse effect - smooth volume oscillation
    gainNode.gain.setValueAtTime(0, currentTime);
    gainNode.gain.linearRampToValueAtTime(config.volume, currentTime + 0.1);
    
    const pulseInterval = setInterval(() => {
      if (audioContext.state === 'closed') return;
      const now = audioContext.currentTime;
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      gainNode.gain.linearRampToValueAtTime(0, now + 0.3);
      gainNode.gain.linearRampToValueAtTime(config.volume, now + 0.6);
    }, 600);

    cleanupCallbacks.push(() => clearInterval(pulseInterval));
  } else if (pattern === "burst") {
    // Burst effect - rapid frequency changes
    oscillator.frequency.setValueAtTime(config.baseFrequency, currentTime);
    
    for (let i = 0; i < 10; i++) {
      const time = currentTime + i * 0.5;
      oscillator.frequency.exponentialRampToValueAtTime(
        config.baseFrequency * (1 + Math.random() * 0.5),
        time
      );
    }
  } else if (pattern === "spiral") {
    // Spiral effect - frequency modulation
    const lfo = audioContext.createOscillator();
    const lfoGain = audioContext.createGain();
    
    lfo.frequency.value = config.modulationRate;
    lfoGain.gain.value = config.baseFrequency * 0.3;
    
    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);
    lfo.start();
    
    cleanupCallbacks.push(() => {
      lfo.stop();
      lfo.disconnect();
      lfoGain.disconnect();
    });
  } else if (pattern === "wave") {
    // Wave effect - gentle panning
    const panner = audioContext.createStereoPanner();
    panner.pan.setValueAtTime(0, currentTime);
    
    for (let i = 0; i < 20; i++) {
      const time = currentTime + i * 0.8;
      const pan = Math.sin(i * 0.5) * 0.7;
      panner.pan.linearRampToValueAtTime(pan, time);
    }
    
    oscillator.disconnect();
    oscillator.connect(panner);
    panner.connect(gainNode);
    
    cleanupCallbacks.push(() => {
      panner.disconnect();
    });
  }

  // Return cleanup function that executes all cleanup callbacks
  return () => {
    cleanupCallbacks.forEach(cleanup => cleanup());
  };
}
