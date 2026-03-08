import { createJiti } from "../../../node_modules/.pnpm/jiti@2.5.1/node_modules/jiti/lib/jiti.mjs";

const jiti = createJiti(import.meta.url, {
  "interopDefault": true,
  "alias": {
    "@vben/tailwind-config": "D:/gitee 源码/vebn-project-demo/internal/tailwind-config"
  },
  "transformOptions": {
    "babel": {
      "plugins": []
    }
  }
})

/** @type {import("D:/gitee 源码/vebn-project-demo/internal/tailwind-config/src/postcss.config.js")} */
const _module = await jiti.import("D:/gitee 源码/vebn-project-demo/internal/tailwind-config/src/postcss.config.ts");

export default _module?.default ?? _module;