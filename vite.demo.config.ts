import { mergeConfig } from "vite";

import base from "./vite.config";

// The clickable preview: the console with the API answered from sample data in the browser
// (src/demo). Built separately into dist-demo/, never into the real console.
export default mergeConfig(base, {
  base: "./",
  build: {
    outDir: "dist-demo",
    rollupOptions: { input: "demo.html" },
  },
});
