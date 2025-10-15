import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Ability, Universe, AbilityValidation } from "@shared/schema";

const abilityFormSchema = z.object({
  description: z.string().min(20, "La descripción debe tener al menos 20 caracteres"),
});

interface AbilityCreatorProps {
  universeId: string;
  onAbilityCreated: (ability: Ability) => void;
}

export function AbilityCreator({ universeId, onAbilityCreated }: AbilityCreatorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [validation, setValidation] = useState<AbilityValidation | null>(null);

  const { data: universe } = useQuery<Universe>({
    queryKey: ["/api/universes", universeId],
  });

  const form = useForm<z.infer<typeof abilityFormSchema>>({
    resolver: zodResolver(abilityFormSchema),
    defaultValues: {
      description: "",
    },
  });

  const validateMutation = useMutation({
    mutationFn: async (data: { universeId: string; description: string }) => {
      console.log("Validating ability:", data);
      const response = await apiRequest("POST", "/api/abilities/validate", data);
      const jsonData = await response.json();
      console.log("Validation response:", jsonData);
      return jsonData as AbilityValidation;
    },
    onSuccess: (data) => {
      console.log("Setting validation data:", data);
      setValidation(data);
    },
    onError: (error) => {
      console.error("Validation error:", error);
      toast({
        title: "Error",
        description: "No se pudo validar la habilidad. Intenta de nuevo.",
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!validation) return;
      const response = await apiRequest("POST", "/api/abilities", {
        universeId,
        userInput: form.getValues().description,
        name: validation.name,
        description: validation.description,
        category: validation.category,
        energyCost: validation.energyCost,
        limitations: validation.limitations || [],
        conditions: validation.conditions || [],
        duration: validation.duration || null,
        cooldown: validation.cooldown || null,
        visualEffect: validation.visualEffect,
        validationStatus: validation.status,
        validationReason: validation.reason,
        powerLevel: validation.powerLevel,
      });
      const jsonData = await response.json();
      return jsonData as Ability;
    },
    onSuccess: (data) => {
      if (data) {
        queryClient.invalidateQueries({ queryKey: ["/api/abilities"] });
        toast({
          title: "¡Habilidad creada!",
          description: `${data.name} ha sido añadida a tu colección.`,
        });
        onAbilityCreated(data);
        form.reset();
        setValidation(null);
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo crear la habilidad. Intenta de nuevo.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof abilityFormSchema>) => {
    validateMutation.mutate({ universeId, description: data.description });
  };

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

  const getStatusText = (status: string) => {
    switch (status) {
      case "valid":
        return "✓ Válida";
      case "broken":
        return "⚠ Rota";
      case "invalid":
        return "✗ Inválida";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-6 h-6 text-chart-1" />
          <h2 className="text-2xl font-heading font-bold">Crear Habilidad</h2>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">
                    Describe tu habilidad
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Ejemplo: Quiero una técnica que concentre energía maldita en las manos para generar ondas de choque..."
                      className="min-h-[150px] resize-none"
                      data-testid="input-ability-description"
                    />
                  </FormControl>
                  <FormDescription>
                    Describe cómo funciona tu técnica, qué hace y cómo se activa
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!validation ? (
              <Button
                type="submit"
                className="w-full gap-2"
                disabled={validateMutation.isPending}
                data-testid="button-validate"
              >
                {validateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Validar Habilidad
                  </>
                )}
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge className={getStatusColor(validation.status)} data-testid="badge-validation-status">
                    {getStatusText(validation.status)}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    Nivel de poder: {validation.powerLevel}/100
                  </span>
                </div>

                <div className="p-4 rounded-md bg-muted/50 space-y-2">
                  <h3 className="font-heading font-bold text-lg" data-testid="text-ability-name">
                    {validation.name}
                  </h3>
                  <p className="text-sm text-muted-foreground" data-testid="text-ability-description">
                    {validation.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">Categoría</span>
                    <p className="text-sm font-mono">{validation.category}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-muted-foreground">Costo</span>
                    <p className="text-sm font-mono">{validation.energyCost}</p>
                  </div>
                  {validation.duration && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Duración</span>
                      <p className="text-sm font-mono">{validation.duration}</p>
                    </div>
                  )}
                  {validation.cooldown && (
                    <div className="space-y-1">
                      <span className="text-xs font-medium text-muted-foreground">Cooldown</span>
                      <p className="text-sm font-mono">{validation.cooldown}</p>
                    </div>
                  )}
                </div>

                {validation.limitations && validation.limitations.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-muted-foreground">Limitaciones</span>
                    <div className="flex flex-wrap gap-2">
                      {validation.limitations.map((limitation, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {limitation}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {validation.conditions && validation.conditions.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-muted-foreground">Condiciones</span>
                    <div className="flex flex-wrap gap-2">
                      {validation.conditions.map((condition, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {condition}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-md bg-card border border-card-border">
                  <p className="text-sm">{validation.reason}</p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setValidation(null);
                      form.reset();
                    }}
                    data-testid="button-reset"
                  >
                    Reintentar
                  </Button>
                  {validation.status === "valid" && (
                    <Button
                      className="flex-1 gap-2"
                      onClick={() => createMutation.mutate()}
                      disabled={createMutation.isPending}
                      data-testid="button-save"
                    >
                      {createMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Guardar Habilidad
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </form>
        </Form>
      </Card>

      {universe?.rules && (
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-5 h-5 text-chart-2" />
            <h3 className="text-lg font-heading font-semibold">Reglas del Sistema</h3>
          </div>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="categories">
              <AccordionTrigger>Categorías Disponibles</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-wrap gap-2">
                  {universe.categories.map((category, index) => (
                    <Badge key={index} variant="outline">
                      {category}
                    </Badge>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="principles">
              <AccordionTrigger>Principios Fundamentales</AccordionTrigger>
              <AccordionContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {(universe.rules as any).principles?.map((principle: string, index: number) => (
                    <li key={index}>• {principle}</li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="examples">
              <AccordionTrigger>Ejemplos Canónicos</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {(universe.rules as any).examples?.map((example: any, index: number) => (
                    <div key={index} className="p-3 rounded-md bg-muted/50">
                      <h4 className="font-semibold text-sm mb-1">{example.name}</h4>
                      <p className="text-xs text-muted-foreground mb-2">{example.description}</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="text-xs">{example.category}</Badge>
                        <Badge variant="outline" className="text-xs">{example.cost}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      )}
    </div>
  );
}
