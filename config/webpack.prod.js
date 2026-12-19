const { merge } = require('webpack-merge')
const { cpSync } = require('node:fs')
const path = require('node:path')
const common = require('./webpack.common.js')

// Keep the previous module at /v5/ with its own relative chunk and font URLs.
module.exports = merge(common, {
  mode: 'production',
  plugins: [{
    apply(compiler) {
      compiler.hooks.afterEmit.tap('ArchiveV5', () => {
        cpSync(path.resolve(__dirname, '../src/archive/v5'),
          path.join(compiler.outputPath, 'v5'), { recursive: true })
      })
    }
  }]
})
