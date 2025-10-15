import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import type { AbilityRequest, AbilityValidation } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/universes", async (_req, res) => {
    try {
      const universes = await storage.getUniverses();
      res.json(universes);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener universos" });
    }
  });

  app.get("/api/universes/:id", async (req, res) => {
    try {
      const universe = await storage.getUniverse(req.params.id);
      if (!universe) {
        return res.status(404).json({ error: "Universo no encontrado" });
      }
      res.json(universe);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener universo" });
    }
  });

  app.get("/api/abilities", async (_req, res) => {
    try {
      const abilities = await storage.getAbilities();
      res.json(abilities);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener habilidades" });
    }
  });

  app.get("/api/abilities/:id", async (req, res) => {
    try {
      const ability = await storage.getAbility(req.params.id);
      if (!ability) {
        return res.status(404).json({ error: "Habilidad no encontrada" });
      }
      res.json(ability);
    } catch (error) {
      res.status(500).json({ error: "Error al obtener habilidad" });
    }
  });

  app.post("/api/abilities/validate", async (req, res) => {
    try {
      console.log("Validate request body:", req.body);
      const { universeId, description } = req.body as AbilityRequest;

      if (!universeId || !description) {
        console.log("Missing required data");
        return res.status(400).json({ error: "Faltan datos requeridos" });
      }

      const universe = await storage.getUniverse(universeId);
      if (!universe) {
        console.log("Universe not found:", universeId);
        return res.status(404).json({ error: "Universo no encontrado" });
      }
      
      console.log("Validating ability for universe:", universe.name);

      const systemPrompt = `Eres un experto analizador de sistemas de poder en anime y manga. Tu trabajo es evaluar si una habilidad propuesta es válida, rota (overpowered) o inválida según las reglas del universo "${universe.name}".

REGLAS DEL SISTEMA:
- Tipo de energía: ${universe.energyType}
- Categorías: ${universe.categories.join(", ")}
- Principios: ${(universe.rules as any).principles?.join("; ")}
- Factores de balance: ${(universe.rules as any).balancingFactors?.join(", ")}

CRITERIOS DE EVALUACIÓN:
1. VÁLIDA: La habilidad tiene un coste apropiado, limitaciones claras, y sigue los principios del sistema
2. ROTA: La habilidad es demasiado poderosa sin costes o limitaciones suficientes
3. INVÁLIDA: La habilidad contradice las reglas fundamentales del sistema o es imposible

EJEMPLOS CANÓNICOS:
${(universe.rules as any).examples?.map((ex: any) => `- ${ex.name}: ${ex.description} (${ex.category}, ${ex.cost}, ${ex.limitation})`).join("\n")}

INSTRUCCIONES:
1. Analiza la descripción de la habilidad
2. Asigna una categoría apropiada
3. Define el coste de energía
4. Establece limitaciones claras
5. Define condiciones de uso si aplica
6. Determina duración y cooldown si es relevante
7. Genera un efecto visual coherente (color, intensidad, patrón, animación)
8. Calcula el nivel de poder (0-100)
9. Da una razón clara de tu veredicto

Responde SOLO con un objeto JSON válido, sin explicaciones adicionales.`;

      const userPrompt = `Analiza esta habilidad propuesta:

"${description}"

Responde con un JSON en este formato exacto:
{
  "status": "valid" | "broken" | "invalid",
  "reason": "explicación detallada del veredicto",
  "name": "nombre de la técnica",
  "description": "descripción mejorada de la técnica",
  "category": "categoría del sistema",
  "energyCost": "descripción del coste",
  "limitations": ["limitación 1", "limitación 2"],
  "conditions": ["condición 1", "condición 2"],
  "duration": "tiempo de duración (opcional)",
  "cooldown": "tiempo de recarga (opcional)",
  "visualEffect": {
    "color": "#hexcolor",
    "intensity": "0.0-1.0",
    "pattern": "pulse | burst | spiral | wave",
    "animation": "expand | rotate | pulse | shimmer"
  },
  "powerLevel": número entre 0-100
}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.8,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content || "{}") as AbilityValidation;
      console.log("OpenAI raw response:", result);
      
      const validatedResult: AbilityValidation = {
        ...result,
        limitations: Array.isArray(result.limitations) ? result.limitations : [],
        conditions: Array.isArray(result.conditions) ? result.conditions : [],
      };
      
      console.log("Sending validated result:", validatedResult);
      res.json(validatedResult);
    } catch (error) {
      console.error("Error validating ability:", error);
      res.status(500).json({ error: "Error al validar habilidad" });
    }
  });

  app.post("/api/abilities", async (req, res) => {
    try {
      const abilityData = req.body;

      const ability = await storage.createAbility({
        universeId: abilityData.universeId,
        name: abilityData.name,
        description: abilityData.description,
        userInput: abilityData.userInput,
        category: abilityData.category,
        energyCost: abilityData.energyCost,
        limitations: abilityData.limitations,
        conditions: abilityData.conditions,
        duration: abilityData.duration,
        cooldown: abilityData.cooldown,
        visualEffect: abilityData.visualEffect,
        validationStatus: abilityData.validationStatus,
        validationReason: abilityData.validationReason,
        powerLevel: abilityData.powerLevel,
      });

      res.json(ability);
    } catch (error) {
      console.error("Error creating ability:", error);
      res.status(500).json({ error: "Error al crear habilidad" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
