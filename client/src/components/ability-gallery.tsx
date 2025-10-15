import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Zap } from "lucide-react";
import type { Ability } from "@shared/schema";

interface AbilityGalleryProps {
  abilities: Ability[];
  onSelectAbility: (ability: Ability) => void;
}

export function AbilityGallery({ abilities, onSelectAbility }: AbilityGalleryProps) {
  if (abilities.length === 0) {
    return (
      <Card className="p-12">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted/50 flex items-center justify-center">
            <Zap className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-lg mb-2">
              No hay habilidades aún
            </h3>
            <p className="text-sm text-muted-foreground">
              Crea tu primera técnica usando el botón "Nueva Habilidad"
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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-heading font-bold">Tus Habilidades</h2>
        <Badge variant="outline">{abilities.length}</Badge>
      </div>

      <div className="space-y-3">
        {abilities.map((ability) => (
          <Card
            key={ability.id}
            className="p-4 hover-elevate active-elevate-2 cursor-pointer transition-all"
            onClick={() => onSelectAbility(ability)}
            data-testid={`card-ability-${ability.id}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-chart-1 flex-shrink-0" />
                  <h3 className="font-heading font-semibold truncate" data-testid={`text-ability-name-${ability.id}`}>
                    {ability.name}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {ability.description}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className={getStatusColor(ability.validationStatus)} data-testid={`badge-status-${ability.id}`}>
                    {ability.validationStatus === "valid" ? "✓" : 
                     ability.validationStatus === "broken" ? "⚠" : "✗"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {ability.category}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-mono">
                    Poder: {ability.powerLevel}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
