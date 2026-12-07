import type { Metadata } from "next";
import { MentalMathWorkshop } from "@/features/arithmetic/components/mental-math-workshop";

export const metadata: Metadata = {
  title: "Hitung Cepat",
  description: "Learn mental math with step-by-step examples and repeatable practice.",
};

export default function MentalMathPage() {
  return <MentalMathWorkshop />;
}
