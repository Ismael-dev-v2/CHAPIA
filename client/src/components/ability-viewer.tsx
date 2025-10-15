import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Box, Layers, Volume2, VolumeX } from "lucide-react";
import type { Ability } from "@shared/schema";
import { AbilityViewer3D } from "./ability-viewer-3d";
import { useAbilityAudio } from "@/hooks/use-ability-audio";

interface AbilityViewerProps {
  ability: Ability | null;
}

export function AbilityViewer({ ability }: AbilityViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [isMuted, setIsMuted] = useState(false);
  
  // Audio for 2D mode
  useAbilityAudio(ability, viewMode === "2d" && !isMuted);
  
  const toggleMute = () => setIsMuted(!isMuted);

  useEffect(() => {
    if (!ability || !canvasRef.current || viewMode !== "2d") return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const visualEffect = ability.visualEffect as any;
    const color = visualEffect.color || "#a855f7";
    const intensity = parseFloat(visualEffect.intensity) || 0.5;
    const pattern = visualEffect.pattern || "pulse";

    // Parse color to RGB
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 168, g: 85, b: 247 };
    };

    const rgb = hexToRgb(color);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      life: number;
      maxLife: number;
      trail: { x: number; y: number; alpha: number }[];
    }

    const particles: Particle[] = [];
    let animationId: number;
    let time = 0;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Create particle emitters based on pattern
    const createParticle = (customX?: number, customY?: number): Particle => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 3;
      
      return {
        x: customX ?? centerX,
        y: customY ?? centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 8,
        life: 1,
        maxLife: 30 + Math.random() * 30,
        trail: []
      };
    };

    // Initialize particles based on pattern
    const initializeParticles = () => {
      if (pattern === "burst") {
        // Explosive burst from center
        for (let i = 0; i < 40; i++) {
          const angle = (Math.PI * 2 * i) / 40;
          const speed = 3 + Math.random() * 4;
          particles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 4 + Math.random() * 6,
            life: 1,
            maxLife: 40 + Math.random() * 20,
            trail: []
          });
        }
      } else if (pattern === "wave") {
        // Flowing wave particles
        for (let i = 0; i < 50; i++) {
          particles.push({
            x: Math.random() * canvas.width,
            y: centerY + (Math.random() - 0.5) * 60,
            vx: 3 + Math.random() * 2,
            vy: 0,
            size: 3 + Math.random() * 5,
            life: 1,
            maxLife: 50 + Math.random() * 30,
            trail: []
          });
        }
      } else if (pattern === "spiral") {
        // Spiral particles
        for (let i = 0; i < 60; i++) {
          const angle = (i / 60) * Math.PI * 4;
          const radius = (i / 60) * 100;
          particles.push({
            x: centerX + Math.cos(angle) * radius,
            y: centerY + Math.sin(angle) * radius,
            vx: -Math.sin(angle) * 2,
            vy: Math.cos(angle) * 2,
            size: 3 + Math.random() * 6,
            life: 1,
            maxLife: 60 + Math.random() * 20,
            trail: []
          });
        }
      } else {
        // Pulse - expanding particles
        for (let i = 0; i < 30; i++) {
          const angle = (Math.PI * 2 * i) / 30;
          const speed = 1.5 + Math.random() * 1.5;
          particles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 5 + Math.random() * 8,
            life: 1,
            maxLife: 60 + Math.random() * 30,
            trail: []
          });
        }
      }
    };

    initializeParticles();

    const animate = () => {
      if (!canvasRef.current || viewMode !== "2d") {
        cancelAnimationFrame(animationId);
        return;
      }

      // Clear with trail effect (motion blur)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Update trail
        p.trail.unshift({ x: p.x, y: p.y, alpha: p.life });
        if (p.trail.length > 15) p.trail.pop();

        // Draw trail
        ctx.globalCompositeOperation = 'lighter';
        for (let t = 0; t < p.trail.length; t++) {
          const trail = p.trail[t];
          const trailSize = p.size * (1 - t / p.trail.length) * 0.7;
          const trailAlpha = trail.alpha * (1 - t / p.trail.length) * intensity;

          const gradient = ctx.createRadialGradient(
            trail.x, trail.y, 0,
            trail.x, trail.y, trailSize * 2
          );
          gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${trailAlpha})`);
          gradient.addColorStop(0.5, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${trailAlpha * 0.5})`);
          gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(trail.x, trail.y, trailSize * 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw main particle with glow
        const glowSize = p.size * 1.5;
        const gradient = ctx.createRadialGradient(
          p.x, p.y, 0,
          p.x, p.y, glowSize
        );
        gradient.addColorStop(0, `rgba(255, 255, 255, ${p.life * intensity})`);
        gradient.addColorStop(0.3, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${p.life * intensity})`);
        gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowSize, 0, Math.PI * 2);
        ctx.fill();

        // Update particle
        if (pattern === "wave") {
          p.vy = Math.sin(p.x * 0.02 + time * 0.1) * 2;
        } else if (pattern === "spiral") {
          const angle = Math.atan2(p.y - centerY, p.x - centerX);
          p.vx += -Math.sin(angle) * 0.05;
          p.vy += Math.cos(angle) * 0.05;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1 / p.maxLife;

        // Remove dead particles or out of bounds
        if (p.life <= 0 || p.x < -50 || p.x > canvas.width + 50 || 
            p.y < -50 || p.y > canvas.height + 50) {
          particles.splice(i, 1);
        }
      }

      ctx.globalCompositeOperation = 'source-over';

      // Emit new particles
      if (pattern === "burst" && particles.length < 50 && time % 3 === 0) {
        for (let i = 0; i < 3; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 3 + Math.random() * 3;
          particles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 3 + Math.random() * 6,
            life: 1,
            maxLife: 40 + Math.random() * 20,
            trail: []
          });
        }
      } else if (pattern === "wave" && particles.length < 60 && time % 2 === 0) {
        particles.push({
          x: -10,
          y: centerY + (Math.random() - 0.5) * 80,
          vx: 4 + Math.random() * 2,
          vy: 0,
          size: 3 + Math.random() * 5,
          life: 1,
          maxLife: 50 + Math.random() * 30,
          trail: []
        });
      } else if (pattern === "pulse" && particles.length < 40 && time % 4 === 0) {
        for (let i = 0; i < 2; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1 + Math.random() * 2;
          particles.push({
            x: centerX,
            y: centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 4 + Math.random() * 8,
            life: 1,
            maxLife: 60 + Math.random() * 30,
            trail: []
          });
        }
      } else if (pattern === "spiral" && particles.length < 70 && time % 3 === 0) {
        const angle = time * 0.1;
        const radius = 30;
        particles.push({
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
          vx: -Math.sin(angle) * 2,
          vy: Math.cos(angle) * 2,
          size: 3 + Math.random() * 6,
          life: 1,
          maxLife: 60 + Math.random() * 20,
          trail: []
        });
      }

      time++;
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [ability, viewMode]);

  if (!ability) {
    return (
      <Card className="h-[600px] flex items-center justify-center">
        <div className="text-center space-y-4 px-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted/50 flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-lg mb-2">
              Selecciona una habilidad
            </h3>
            <p className="text-sm text-muted-foreground">
              Crea o selecciona una técnica para ver su animación
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "valid":
        return "bg-chart-3 text-white";
      case "broken":
        return "bg-chart-4 text-white";
      case "invalid":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className="overflow-hidden" data-testid="card-ability-viewer">
      <div className="relative h-[300px] bg-gradient-to-br from-card via-background to-card flex items-center justify-center border-b border-card-border">
        {viewMode === "2d" ? (
          <canvas
            key="canvas-2d"
            ref={canvasRef}
            width={600}
            height={300}
            className="w-full h-full"
          />
        ) : (
          <AbilityViewer3D key="viewer-3d" ability={ability} isMuted={isMuted} />
        )}
        
        <div className="absolute top-4 left-4 flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setViewMode(viewMode === "2d" ? "3d" : "2d")}
            className="gap-2"
            data-testid="button-toggle-view"
          >
            {viewMode === "2d" ? (
              <>
                <Box className="w-4 h-4" />
                3D
              </>
            ) : (
              <>
                <Layers className="w-4 h-4" />
                2D
              </>
            )}
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={toggleMute}
            data-testid="button-toggle-audio"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </Button>
        </div>
        
        <div className="absolute top-4 right-4">
          <Badge className={getStatusColor(ability.validationStatus)}>
            {ability.validationStatus === "valid" ? "✓ Válida" : 
             ability.validationStatus === "broken" ? "⚠ Rota" : "✗ Inválida"}
          </Badge>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-heading font-bold mb-2" data-testid="text-viewer-ability-name">
            {ability.name}
          </h2>
          <p className="text-muted-foreground" data-testid="text-viewer-ability-description">
            {ability.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Categoría</span>
            <p className="text-sm font-mono">{ability.category}</p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Costo</span>
            <p className="text-sm font-mono">{ability.energyCost}</p>
          </div>
          {ability.duration && (
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Duración</span>
              <p className="text-sm font-mono">{ability.duration}</p>
            </div>
          )}
          {ability.cooldown && (
            <div className="space-y-1">
              <span className="text-xs font-medium text-muted-foreground">Cooldown</span>
              <p className="text-sm font-mono">{ability.cooldown}</p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <span className="text-xs font-medium text-muted-foreground mb-2 block">
              Limitaciones
            </span>
            <div className="flex flex-wrap gap-2">
              {ability.limitations.map((limitation, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {limitation}
                </Badge>
              ))}
            </div>
          </div>

          {ability.conditions.length > 0 && (
            <div>
              <span className="text-xs font-medium text-muted-foreground mb-2 block">
                Condiciones
              </span>
              <div className="flex flex-wrap gap-2">
                {ability.conditions.map((condition, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {condition}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Nivel de Poder</span>
            <span className="text-sm font-mono font-bold">{ability.powerLevel}/100</span>
          </div>
          <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-chart-1 to-chart-2 transition-all duration-500"
              style={{ width: `${ability.powerLevel}%` }}
            />
          </div>
        </div>

        <div className="p-3 rounded-md bg-muted/50">
          <p className="text-sm">{ability.validationReason}</p>
        </div>
      </div>
    </Card>
  );
}
