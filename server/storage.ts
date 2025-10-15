import { type Ability, type InsertAbility, type Universe } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUniverses(): Promise<Universe[]>;
  getUniverse(id: string): Promise<Universe | undefined>;
  getAbilities(): Promise<Ability[]>;
  getAbility(id: string): Promise<Ability | undefined>;
  createAbility(ability: InsertAbility): Promise<Ability>;
}

export class MemStorage implements IStorage {
  private universes: Map<string, Universe>;
  private abilities: Map<string, Ability>;

  constructor() {
    this.universes = new Map();
    this.abilities = new Map();
    this.initializeUniverses();
  }

  private initializeUniverses() {
    const universesData: Universe[] = [
      {
        id: "hunter-x-hunter",
        name: "Hunter x Hunter",
        description: "Sistema Nen con 6 categorías principales y principios de riesgo-recompensa",
        icon: "⚡",
        energyType: "Nen (Aura)",
        categories: ["Enhancer", "Transmuter", "Emitter", "Conjurer", "Manipulator", "Specialist"],
        rules: {
          energyTypes: ["Aura", "Nen"],
          categories: ["Enhancer", "Transmuter", "Emitter", "Conjurer", "Manipulator", "Specialist"],
          principles: [
            "Las habilidades requieren un coste de aura proporcional a su poder",
            "Las limitaciones y condiciones incrementan el poder de la técnica",
            "Cada categoría tiene fortalezas y debilidades específicas",
            "El uso excesivo de aura puede causar agotamiento o muerte"
          ],
          balancingFactors: [
            "Coste de aura",
            "Tiempo de preparación",
            "Condiciones de activación",
            "Limitaciones autoimpuestas",
            "Riesgo personal"
          ],
          examples: [
            {
              name: "Jajanken",
              description: "Tres técnicas basadas en piedra, papel o tijera con diferentes efectos",
              category: "Enhancer",
              cost: "Alto consumo de aura concentrada",
              limitation: "Requiere tiempo de carga y declaración verbal"
            },
            {
              name: "Bungee Gum",
              description: "Aura con propiedades elásticas y adhesivas",
              category: "Transmuter",
              cost: "Moderado mantenimiento de aura",
              limitation: "Limitado por la cantidad de aura disponible"
            }
          ]
        }
      },
      {
        id: "jujutsu-kaisen",
        name: "Jujutsu Kaisen",
        description: "Energía maldita con técnicas innatas y de dominio expansivo",
        icon: "👁️",
        energyType: "Energía Maldita",
        categories: ["Técnica Innata", "Técnica de Barrera", "Técnica de Invocación", "Dominio Expansivo"],
        rules: {
          energyTypes: ["Energía Maldita", "Energía Maldita Inversa"],
          categories: ["Técnica Innata", "Técnica de Barrera", "Técnica de Invocación", "Dominio Expansivo"],
          principles: [
            "La energía maldita nace de emociones negativas",
            "Las técnicas innatas son únicas para cada hechicero",
            "Los dominios expansivos son el máximo nivel de una técnica",
            "El pacto vinculante puede potenciar habilidades a cambio de restricciones"
          ],
          balancingFactors: [
            "Consumo de energía maldita",
            "Complejidad de la técnica",
            "Condiciones específicas",
            "Riesgo de agotamiento",
            "Pactos vinculantes"
          ],
          examples: [
            {
              name: "Técnica de Limitless",
              description: "Control del espacio mediante manipulación del infinito",
              category: "Técnica Innata",
              cost: "Altísimo consumo constante de energía",
              limitation: "Requiere los Seis Ojos para uso efectivo"
            },
            {
              name: "Dominio Expansivo: Santuario Malévolo",
              description: "Espacio donde todos los ataques son certeros",
              category: "Dominio Expansivo",
              cost: "Consumo masivo de energía maldita",
              limitation: "Solo puede mantenerse por tiempo limitado"
            }
          ]
        }
      },
      {
        id: "dragon-ball",
        name: "Dragon Ball",
        description: "Sistema de Ki con transformaciones y técnicas de energía",
        icon: "🔥",
        energyType: "Ki",
        categories: ["Técnica de Energía", "Transformación", "Técnica Física", "Técnica Especial"],
        rules: {
          energyTypes: ["Ki", "Ki Divino", "Ki Destructor"],
          categories: ["Técnica de Energía", "Transformación", "Técnica Física", "Técnica Especial"],
          principles: [
            "El Ki es la energía vital universal que todos poseen",
            "Las transformaciones multiplican el poder base",
            "Las técnicas consumen Ki proporcional a su poder",
            "El entrenamiento y control son fundamentales"
          ],
          balancingFactors: [
            "Consumo de Ki",
            "Tiempo de carga",
            "Desgaste físico",
            "Precisión requerida",
            "Nivel de poder necesario"
          ],
          examples: [
            {
              name: "Kamehameha",
              description: "Onda de energía concentrada disparada desde las manos",
              category: "Técnica de Energía",
              cost: "Variable según la energía invertida",
              limitation: "Requiere tiempo de carga para máximo poder"
            },
            {
              name: "Ultra Instinto",
              description: "Estado donde el cuerpo reacciona sin pensar",
              category: "Transformación",
              cost: "Desgaste extremo del cuerpo",
              limitation: "Difícil de mantener y activar a voluntad"
            }
          ]
        }
      },
      {
        id: "naruto",
        name: "Naruto",
        description: "Sistema de Chakra con jutsu, kekkei genkai y técnicas elementales",
        icon: "🍥",
        energyType: "Chakra",
        categories: ["Ninjutsu", "Genjutsu", "Taijutsu", "Kekkei Genkai", "Senjutsu"],
        rules: {
          energyTypes: ["Chakra", "Chakra de la Naturaleza", "Chakra de Bestia con Cola"],
          categories: ["Ninjutsu", "Genjutsu", "Taijutsu", "Kekkei Genkai", "Senjutsu"],
          principles: [
            "El chakra se forma mezclando energía física y espiritual",
            "Los jutsu requieren sellos de mano y concentración",
            "Los kekkei genkai son habilidades hereditarias únicas",
            "El senjutsu combina chakra natural con chakra personal"
          ],
          balancingFactors: [
            "Consumo de chakra",
            "Complejidad de sellos",
            "Tiempo de preparación",
            "Límites de linaje",
            "Riesgo de petrificación en senjutsu"
          ],
          examples: [
            {
              name: "Rasengan",
              description: "Esfera de chakra rotatorio concentrado",
              category: "Ninjutsu",
              cost: "Alto consumo de chakra",
              limitation: "Requiere control perfecto y concentración continua"
            },
            {
              name: "Sharingan",
              description: "Dojutsu que permite copiar jutsu y predecir movimientos",
              category: "Kekkei Genkai",
              cost: "Desgaste visual progresivo",
              limitation: "Solo disponible para el clan Uchiha"
            }
          ]
        }
      },
      {
        id: "one-piece",
        name: "One Piece",
        description: "Sistema de Haki y Frutas del Diablo con poderes únicos",
        icon: "🏴‍☠️",
        energyType: "Haki / Akuma no Mi",
        categories: ["Haki de Observación", "Haki de Armadura", "Haki del Rey", "Paramecia", "Zoan", "Logia"],
        rules: {
          energyTypes: ["Haki", "Poder de Fruta del Diablo"],
          categories: ["Haki de Observación", "Haki de Armadura", "Haki del Rey", "Paramecia", "Zoan", "Logia"],
          principles: [
            "El Haki es la manifestación de la voluntad espiritual",
            "Las Frutas del Diablo otorgan poderes únicos pero quitan la habilidad de nadar",
            "Solo puede existir una fruta de cada tipo en el mundo",
            "El Haki del Rey es extremadamente raro y no puede entrenarse"
          ],
          balancingFactors: [
            "Desgaste mental del Haki",
            "Debilidad al agua y piedra marina",
            "Creatividad en uso de poder",
            "Despertar de fruta requiere maestría extrema",
            "Incompatibilidad Haki-Fruta"
          ],
          examples: [
            {
              name: "Gomu Gomu no Mi",
              description: "Convierte el cuerpo en goma elástica",
              category: "Paramecia",
              cost: "Vulnerabilidad al agua",
              limitation: "Vulnerable a ataques cortantes sin Haki de Armadura"
            },
            {
              name: "Haki del Rey Conquistador",
              description: "Manifestación de voluntad suprema que deja inconscientes a débiles",
              category: "Haki del Rey",
              cost: "Solo innato, no puede aprenderse",
              limitation: "Requiere fuerza de voluntad inquebrantable"
            }
          ]
        }
      },
      {
        id: "bleach",
        name: "Bleach",
        description: "Sistema de Reiatsu con Zanpakuto y transformaciones espirituales",
        icon: "⚔️",
        energyType: "Reiatsu (Presión Espiritual)",
        categories: ["Shikai", "Bankai", "Hollow", "Quincy", "Kidō"],
        rules: {
          energyTypes: ["Reiatsu", "Reishi", "Poder Hollow", "Poder Quincy"],
          categories: ["Shikai", "Bankai", "Hollow", "Quincy", "Kidō"],
          principles: [
            "El Reiatsu es la presión espiritual que emana del alma",
            "Cada Zanpakuto tiene habilidades únicas basadas en el portador",
            "El Bankai multiplica el poder pero requiere años de entrenamiento",
            "El Kidō equilibra entre ofensivo (Hadō) y defensivo (Bakudō)"
          ],
          balancingFactors: [
            "Consumo de Reiatsu",
            "Sincronización con Zanpakuto",
            "Tiempo de entrenamiento para Bankai",
            "Riesgo de transformación Hollow",
            "Canto completo vs canto abreviado en Kidō"
          ],
          examples: [
            {
              name: "Getsuga Tensho",
              description: "Onda de energía espiritual concentrada disparada desde Zangetsu",
              category: "Shikai",
              cost: "Moderado consumo de Reiatsu",
              limitation: "Poder limitado por sincronización con Zanpakuto"
            },
            {
              name: "Tensa Zangetsu",
              description: "Bankai que comprime todo el poder en velocidad extrema",
              category: "Bankai",
              cost: "Altísimo desgaste físico y espiritual",
              limitation: "Forma inestable que puede dañar al usuario"
            }
          ]
        }
      },
      {
        id: "marvel",
        name: "Marvel",
        description: "Poderes mutantes, cósmicos y místicos del multiverso Marvel",
        icon: "🦸",
        energyType: "Energía Mutante / Cósmica / Mística",
        categories: ["Mutante", "Cósmico", "Místico", "Tecnológico", "Simbionte"],
        rules: {
          energyTypes: ["Gen-X Mutante", "Poder Cósmico", "Energía Mística", "Tecnología Avanzada"],
          categories: ["Mutante", "Cósmico", "Místico", "Tecnológico", "Simbionte"],
          principles: [
            "Los poderes mutantes se activan por el gen-X durante la pubertad",
            "El poder cósmico proviene de entidades universales",
            "La magia requiere conocimiento y fuerza de voluntad",
            "La tecnología puede replicar poderes pero tiene límites"
          ],
          balancingFactors: [
            "Control sobre el poder",
            "Efectos secundarios físicos o mentales",
            "Dependencia de fuente externa",
            "Vulnerabilidades específicas",
            "Consecuencias morales del uso"
          ],
          examples: [
            {
              name: "Control de Magnetismo",
              description: "Manipulación total de campos magnéticos y metales",
              category: "Mutante",
              cost: "Desgaste mental con uso prolongado",
              limitation: "Requiere concentración y puede afectar dispositivos electrónicos"
            },
            {
              name: "Poder de las Gemas del Infinito",
              description: "Control sobre aspectos fundamentales del universo",
              category: "Cósmico",
              cost: "Usuario normal puede morir por el poder",
              limitation: "Requiere gauntlet para uso seguro, poder absoluto corrompe"
            }
          ]
        }
      },
      {
        id: "dc",
        name: "DC Comics",
        description: "Poderes metahumanos, Speed Force y energía del universo DC",
        icon: "🦇",
        energyType: "Meta-Gene / Speed Force / Energía Emocional",
        categories: ["Metahumano", "Speed Force", "Kryptoniano", "Linterna", "Magia"],
        rules: {
          energyTypes: ["Meta-Gene", "Speed Force", "Energía Solar", "Fuerza de Voluntad", "Magia DC"],
          categories: ["Metahumano", "Speed Force", "Kryptoniano", "Linterna", "Magia"],
          principles: [
            "El meta-gene otorga poderes por eventos traumáticos o exposición",
            "La Speed Force es una dimensión de energía cinética",
            "Los kryptonianos absorben energía solar para sus poderes",
            "Los anillos de poder responden a emociones específicas"
          ],
          balancingFactors: [
            "Consumo de energía",
            "Debilidades específicas (kryptonita, color amarillo)",
            "Fuerza de voluntad o emoción requerida",
            "Paradojas temporales con Speed Force",
            "Corrupción por uso excesivo de poder"
          ],
          examples: [
            {
              name: "Super Velocidad",
              description: "Acceso a la Speed Force para velocidad sobrehumana",
              category: "Speed Force",
              cost: "Metabolismo acelerado requiere nutrición constante",
              limitation: "Riesgo de quedar atrapado en Speed Force"
            },
            {
              name: "Construcciones de Energía Verde",
              description: "Crear cualquier objeto con fuerza de voluntad",
              category: "Linterna",
              cost: "Depende de carga del anillo y fuerza de voluntad",
              limitation: "Vulnerable al color amarillo (miedo) en versiones clásicas"
            }
          ]
        }
      }
    ];

    universesData.forEach(universe => {
      this.universes.set(universe.id, universe);
    });
  }

  async getUniverses(): Promise<Universe[]> {
    return Array.from(this.universes.values());
  }

  async getUniverse(id: string): Promise<Universe | undefined> {
    return this.universes.get(id);
  }

  async getAbilities(): Promise<Ability[]> {
    return Array.from(this.abilities.values());
  }

  async getAbility(id: string): Promise<Ability | undefined> {
    return this.abilities.get(id);
  }

  async createAbility(insertAbility: InsertAbility): Promise<Ability> {
    const id = randomUUID();
    const ability: Ability = { ...insertAbility, id };
    this.abilities.set(id, ability);
    return ability;
  }
}

export const storage = new MemStorage();
