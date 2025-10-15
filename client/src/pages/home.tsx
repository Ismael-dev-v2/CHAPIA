import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UniverseSelector } from "@/components/universe-selector";
import { AbilityCreator } from "@/components/ability-creator";
import { AbilityViewer } from "@/components/ability-viewer";
import { AbilityGallery } from "@/components/ability-gallery";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Stars, Shield } from "lucide-react";
import type { Ability, Universe } from "@shared/schema";

export default function Home() {
  const [selectedUniverse, setSelectedUniverse] = useState<string | null>(null);
  const [selectedAbility, setSelectedAbility] = useState<Ability | null>(null);
  const [showCreator, setShowCreator] = useState(false);

  const { data: universes = [] } = useQuery<Universe[]>({
    queryKey: ["/api/universes"],
  });

  const { data: abilities = [] } = useQuery<Ability[]>({
    queryKey: ["/api/abilities"],
  });

  const currentUniverse = universes.find(u => u.id === selectedUniverse);

  return (
    <div className="min-h-screen bg-background">
      {!selectedUniverse ? (
        <div className="relative min-h-screen flex flex-col">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-chart-1/20 rounded-full blur-3xl animate-pulse-glow" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-chart-2/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1s" }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-chart-5/10 rounded-full blur-3xl animate-float" />
          </div>

          <div className="relative z-10 flex-1 flex flex-col">
            <header className="container mx-auto px-6 py-8">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Sparkles className="w-8 h-8 text-chart-1 animate-energy-pulse" />
                </div>
                <h1 className="text-3xl font-heading font-bold text-gradient-energy">
                  CHAPIA
                </h1>
              </div>
            </header>

            <div className="flex-1 flex items-center justify-center px-6 pb-20">
              <div className="max-w-5xl w-full text-center space-y-12">
                <div className="space-y-6">
                  <h2 className="text-6xl md:text-7xl font-heading font-bold tracking-tight leading-tight">
                    Crea Tu
                    <span className="block text-gradient-primary">Técnica Definitiva</span>
                  </h2>
                  <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                    Diseña habilidades personalizadas para tus universos favoritos. 
                    Validadas por IA, equilibradas y con animaciones espectaculares.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-md bg-card/50 backdrop-blur-sm border border-card-border">
                    <Zap className="w-5 h-5 text-chart-1" />
                    <span className="text-sm font-medium">Validación con IA</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-md bg-card/50 backdrop-blur-sm border border-card-border">
                    <Stars className="w-5 h-5 text-chart-2" />
                    <span className="text-sm font-medium">Efectos Visuales</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-md bg-card/50 backdrop-blur-sm border border-card-border">
                    <Shield className="w-5 h-5 text-chart-3" />
                    <span className="text-sm font-medium">Sistema Balanceado</span>
                  </div>
                </div>

                <div className="pt-8">
                  <h3 className="text-2xl font-heading font-semibold mb-8">
                    Selecciona tu Universo
                  </h3>
                  <UniverseSelector
                    universes={universes}
                    onSelect={setSelectedUniverse}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="min-h-screen">
          <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border">
            <div className="container mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedUniverse(null);
                      setShowCreator(false);
                      setSelectedAbility(null);
                    }}
                    data-testid="button-back"
                  >
                    ← Volver
                  </Button>
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-6 h-6 text-chart-1" />
                    <div>
                      <h1 className="text-xl font-heading font-bold">CHAPIA</h1>
                      <p className="text-xs text-muted-foreground">{currentUniverse?.name}</p>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => {
                    setShowCreator(true);
                    setSelectedAbility(null);
                  }}
                  className="gap-2"
                  data-testid="button-create-ability"
                >
                  <Sparkles className="w-4 h-4" />
                  Nueva Habilidad
                </Button>
              </div>
            </div>
          </header>

          <main className="container mx-auto px-6 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr,1.5fr] gap-8">
              <div className="space-y-6">
                {showCreator ? (
                  <AbilityCreator
                    universeId={selectedUniverse}
                    onAbilityCreated={(ability) => {
                      setSelectedAbility(ability);
                      setShowCreator(false);
                    }}
                  />
                ) : (
                  <AbilityGallery
                    abilities={abilities.filter(a => a.universeId === selectedUniverse)}
                    onSelectAbility={setSelectedAbility}
                  />
                )}
              </div>

              <div className="lg:sticky lg:top-24 h-fit">
                <AbilityViewer ability={selectedAbility} />
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
