"use client";
import { createContext } from "react";

// Only the material lab provides this. Integrated scenes retain automatic tiering.
export const LabTierContext = createContext<"full" | "light" | null>(null);
