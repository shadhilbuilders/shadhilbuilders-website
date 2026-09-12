import type { LucideIcon } from "lucide-react";
import {
  Baby,
  Building2,
  Camera,
  Clock,
  Dumbbell,
  Film,
  Footprints,
  Lock,
  PartyPopper,
  Plug,
  ShieldCheck,
  Sparkles,
  Sun,
  Trees,
  UserCheck,
  Waves,
} from "lucide-react";

/** Pick a lucide icon for an amenity/security string by keyword match. */
export function amenityIcon(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes("camera") || n.includes("cctv") || n.includes("security camera"))
    return Camera;
  if (n.includes("club")) return Building2;
  if (n.includes("party")) return PartyPopper;
  if (n.includes("children")) return Baby;
  if (n.includes("walk")) return Footprints;
  if (n.includes("gym")) return Dumbbell;
  if (n.includes("yoga")) return Sparkles;
  if (n.includes("pool")) return Waves;
  if (n.includes("natural") || n.includes("green") || n.includes("garden") || n.includes("tree"))
    return Trees;
  if (n.includes("24/7") || n.includes("gated") || n.includes("trained")) return Clock;
  if (n.includes("visitor")) return UserCheck;
  if (n.includes("surveillance")) return Camera;
  if (n.includes("secure") || n.includes("locked") || n.includes("community")) return Lock;
  if (n.includes("pergola") || n.includes("balcony")) return Sun;
  if (n.includes("underground eb") || n.includes("eb")) return Plug;
  if (n.includes("solar")) return Sun;
  if (n.includes("private theatre") || n.includes("theatre") || n.includes("theater")) return Film;
  return ShieldCheck;
}
