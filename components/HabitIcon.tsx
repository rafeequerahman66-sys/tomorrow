"use client";

import { Droplet, BookOpen, Dumbbell, Leaf, Target } from "lucide-react";

const MAP = {
  droplet: Droplet,
  book: BookOpen,
  dumbbell: Dumbbell,
  leaf: Leaf,
  target: Target,
} as const;

export function HabitIcon({
  name,
  size = 19,
}: {
  name: string;
  size?: number;
}) {
  const Icon = MAP[name as keyof typeof MAP] || Target;
  return <Icon size={size} />;
}
