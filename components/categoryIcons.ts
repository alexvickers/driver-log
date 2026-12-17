import { Coffee, Droplets, Fuel, Milestone, Tag, UtensilsCrossed, Wrench, type LucideIcon } from "lucide-react";
import type { Category } from "../lib/types";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  fuel: Fuel,
  food: UtensilsCrossed,
  caffeine: Coffee,
  maintenance: Wrench,
  wash: Droplets,
  tolls: Milestone,
  other: Tag,
};
