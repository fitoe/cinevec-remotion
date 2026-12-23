/**
 * Route 3 · Pure JSON Character Skins for 《重生之回到40年前做医美》V2 · EP01
 * Covers BOTH FullBodyRig (`FULL_SKINS`) and ParameterizedHalfBodyRig (`HALF_SKINS`).
 * ZERO custom *Puppet.tsx allowed!
 */
import type { CharacterSkin } from "@cinevec/engine";
import type { HalfBodySkinSpec } from "../engine/rig/ParameterizedHalfBodyRig";

export const V2_FULL_SKINS: Record<string, CharacterSkin> = {
  akun_2009: { name: "akun_2009", skinColor: "#e8cfb6", hairColor: "#141a28", topColor: "#eef1f5", bottomColor: "#1e2a3a", accentColor: "#1f2e46", shoeColor: "#12161f", garment: "pants" },
  akun_2026: { name: "akun_2026", skinColor: "#ebd2ba", hairColor: "#141a28", topColor: "#1f324d", bottomColor: "#162030", accentColor: "#38bdf8", shoeColor: "#111622", garment: "pants" },
  akun_1987: { name: "akun_1987", skinColor: "#f0d4b8", hairColor: "#141a28", topColor: "#6e7366", bottomColor: "#3e4652", accentColor: "#e6e0d2", shoeColor: "#1c2028", garment: "coat" },
  akun_1994: { name: "akun_1994", skinColor: "#edd2b8", hairColor: "#141a28", topColor: "#334155", bottomColor: "#1e293b", accentColor: "#cbd5e1", shoeColor: "#141820", garment: "coat" },
  auntie_1987: { name: "auntie_1987", skinColor: "#edd0b4", hairColor: "#171c29", topColor: "#9c875e", bottomColor: "#4b4238", accentColor: "#f2ece0", shoeColor: "#241f1c", garment: "dress", headgear: "bob_hair", heightScale: 0.95 },
  girl_1987: { name: "girl_1987", skinColor: "#f2dac2", hairColor: "#141824", topColor: "#e8e0cf", bottomColor: "#6d6658", accentColor: "#d4ccb8", shoeColor: "#26221e", garment: "dress", headgear: "bob_hair", heightScale: 0.93 },
  bystander_1987: { name: "bystander_1987", skinColor: "#e9ceb3", hairColor: "#1b202b", topColor: "#757267", bottomColor: "#3c3e42", accentColor: "#c8c2b4", shoeColor: "#1d1e22", garment: "pants", headgear: "cap" },
  bystander2_1987: { name: "bystander2_1987", skinColor: "#e5c8ac", hairColor: "#222630", topColor: "#5c646d", bottomColor: "#323840", accentColor: "#d4cbb8", shoeColor: "#1d1e22", garment: "pants" },
};

export const V2_HALF_SKINS: Record<string, HalfBodySkinSpec> = {
  akun_2009: { id: "akun_2009", coatColor: "#EEF1F5", coatShade: "#CBD5E1", collarColor: "#FFFFFF", tieColor: "#1F2E46", skinColor: "#E8CFB6", skinShadow: "#D4B395", hairColor: "#141A28", hairStyle: "parted", defaultMood: "worried" },
  akun_2026: { id: "akun_2026", coatColor: "#1F324D", coatShade: "#142235", collarColor: "#E2E8F0", tieColor: "#38BDF8", skinColor: "#EBD2BA", skinShadow: "#D7B799", hairColor: "#141A28", hairStyle: "parted", defaultMood: "neutral" },
  akun_1987: { id: "akun_1987", coatColor: "#6E7366", coatShade: "#4F5449", collarColor: "#E6E0D2", skinColor: "#F0D4B8", skinShadow: "#DCBA9B", hairColor: "#141A28", hairStyle: "parted", defaultMood: "neutral" },
  akun_1994: { id: "akun_1994", coatColor: "#334155", coatShade: "#1E293B", collarColor: "#CBD5E1", tieColor: "#0F172A", skinColor: "#EDD2B8", skinShadow: "#D8B899", hairColor: "#141A28", hairStyle: "parted", defaultMood: "neutral" },
  finance_2009: { id: "finance_2009", coatColor: "#32435C", coatShade: "#223044", collarColor: "#F5F2EA", skinColor: "#EFD5BC", skinShadow: "#DCBCA0", hairColor: "#171C29", hairStyle: "bob", glasses: true, defaultMood: "worried" },
  barber_1987: { id: "barber_1987", coatColor: "#C8C2B4", coatShade: "#9F9888", collarColor: "#F2ECE0", skinColor: "#EBD0B5", skinShadow: "#D6B597", hairColor: "#222630", hairStyle: "short", apron: true, defaultMood: "worried" },
  doctor_1987: { id: "doctor_1987", coatColor: "#EDF2F7", coatShade: "#CBD5E1", collarColor: "#475569", skinColor: "#ECD2B8", skinShadow: "#D8B899", hairColor: "#3B424D", hairStyle: "short", glasses: true, defaultMood: "neutral" },
  father_1994: { id: "father_1994", coatColor: "#6E7F91", coatShade: "#506072", collarColor: "#E2E8F0", skinColor: "#E5C8AC", skinShadow: "#CFAF91", hairColor: "#3E434C", hairStyle: "short", defaultMood: "worried" },
  mother_1994: { id: "mother_1994", coatColor: "#8E6F64", coatShade: "#6E544B", collarColor: "#F2ECE0", skinColor: "#EED5BD", skinShadow: "#DBBA9C", hairColor: "#2A2628", hairStyle: "bob", defaultMood: "worried" },
  investor_1994: { id: "investor_1994", coatColor: "#2A3447", coatShade: "#1B2230", collarColor: "#F4F6F9", tieColor: "#8B1E2D", skinColor: "#EDD3BA", skinShadow: "#D8B99B", hairColor: "#141A26", hairStyle: "parted", defaultMood: "neutral" },
};
