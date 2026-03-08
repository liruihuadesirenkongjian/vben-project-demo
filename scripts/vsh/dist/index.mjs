import { createJiti } from "../../../node_modules/.pnpm/jiti@2.5.1/node_modules/jiti/lib/jiti.mjs";

const jiti = createJiti(import.meta.url, {
  "interopDefault": true,
  "alias": {
    "@vben/vsh": "D:/gitee 源码/vebn-project-demo/scripts/vsh"
  },
  "transformOptions": {
    "babel": {
      "plugins": []
    }
  }
})

/** @type {import("D:/gitee 源码/vebn-project-demo/scripts/vsh/src/index.js")} */
const _module = await jiti.import("D:/gitee 源码/vebn-project-demo/scripts/vsh/src/index.ts");

export default _module?.default ?? _module;