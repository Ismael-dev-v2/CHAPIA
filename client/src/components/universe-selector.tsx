import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Universe } from "@shared/schema";

interface UniverseSelectorProps {
  universes: Universe[];
  onSelect: (universeId: string) => void;
}

export function UniverseSelector({ universes, onSelect }: UniverseSelectorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {universes.map((universe) => (
        <Card
          key={universe.id}
          className="relative overflow-hidden hover-elevate active-elevate-2 cursor-pointer transition-all duration-300"
          onClick={() => onSelect(universe.id)}
          data-testid={`card-universe-${universe.id}`}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-chart-1/10 via-transparent to-chart-2/10" />
          
          <div className="relative p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-5xl">{universe.icon}</div>
              <Badge variant="outline" className="text-xs">
                {universe.energyType}
              </Badge>
            </div>

            <div>
              <h3 className="text-xl font-heading font-bold mb-2">{universe.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {universe.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {universe.categories.slice(0, 3).map((category, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {category}
                </Badge>
              ))}
              {universe.categories.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{universe.categories.length - 3}
                </Badge>
              )}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
