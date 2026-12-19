import { redirect } from "next/navigation";

// Halaman lama (KONSEP 5.11b): kelola level pindah ke Control panel → User Level.
export default function LevelPenggunaRedirect() {
  redirect("/control-panel/level");
}
