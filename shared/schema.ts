import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const universes = pgTable("universes", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  energyType: text("energy_type").notNull(),
  categories: text("categories").array().notNull(),
  rules: jsonb("rules").notNull(),
});

export const abilities = pgTable("abilities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  universeId: varchar("universe_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  userInput: text("user_input").notNull(),
  category: text("category").notNull(),
  energyCost: text("energy_cost").notNull(),
  limitations: text("limitations").array().notNull(),
  conditions: text("conditions").array().notNull(),
  duration: text("duration"),
  cooldown: text("cooldown"),
  visualEffect: jsonb("visual_effect").notNull(),
  validationStatus: text("validation_status").notNull(),
  validationReason: text("validation_reason").notNull(),
  powerLevel: integer("power_level").notNull(),
});

export const insertAbilitySchema = createInsertSchema(abilities).omit({
  id: true,
});

export type InsertAbility = z.infer<typeof insertAbilitySchema>;
export type Ability = typeof abilities.$inferSelect;
export type Universe = typeof universes.$inferSelect;

export interface AbilityRequest {
  universeId: string;
  description: string;
}

export interface AbilityValidation {
  status: "valid" | "broken" | "invalid";
  reason: string;
  name: string;
  description: string;
  category: string;
  energyCost: string;
  limitations: string[];
  conditions: string[];
  duration?: string;
  cooldown?: string;
  visualEffect: {
    color: string;
    intensity: string;
    pattern: string;
    animation: string;
  };
  powerLevel: number;
}

export interface UniverseRules {
  energyTypes: string[];
  categories: string[];
  principles: string[];
  balancingFactors: string[];
  examples: Array<{
    name: string;
    description: string;
    category: string;
    cost: string;
    limitation: string;
  }>;
}
