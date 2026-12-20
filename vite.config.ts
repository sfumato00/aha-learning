import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
  publicDir: "m1-assembly/site",
  plugins: [cloudflare()],
});
