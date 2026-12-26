import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { execSync } from "node:child_process";

function getLastGitUpdate() {
  try {
    const iso = execSync("git log -1 --format=%cI").toString().trim();
    const dt = new Date(iso);
    const data = dt.toLocaleDateString("pt-BR");
    const hora = dt.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${data} às ${hora}`;
  } catch {
    return "Indisponível";
  }
}

export default defineConfig({
  plugins: [react()],
  define: {
    __LAST_UPDATE__: JSON.stringify(getLastGitUpdate()),
  },
});
