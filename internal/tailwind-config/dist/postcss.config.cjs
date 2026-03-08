const { createJiti } = require("../../../node_modules/.pnpm/jiti@2.5.1/node_modules/jiti/lib/jiti.cjs")

const jiti = createJiti(__filename, {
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
module.exports = jiti("D:/gitee 源码/vebn-project-demo/internal/tailwind-config/src/postcss.config.ts")