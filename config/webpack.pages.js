const HtmlWebpackPlugin = require('html-webpack-plugin')

function createPages(template, filename, chunks) {
  return new HtmlWebpackPlugin({
    template: template,
    hash: true,
    filename: filename,
    chunks: chunks
  })
}

const htmlPages = [
  createPages('./src/pages/home.html', './demo.html', ['home']),
  createPages('./src/pages/request.html', './demo-retry.html', ['request']),
  createPages('./src/pages/powerdot.html', './powerdot.html', ['powerdot']),
  createPages('./src/pages/request.html', './request.html', ['request']),
  createPages('./src/pages/technologies.html', './technologies.html', ['technologies']),
  createPages('./src/pages/mobile.html', './mobile.html', ['mobile']),
  createPages('./src/pages/services.html', './services.html', ['services']),
  createPages('./src/pages/cases.html', './cases.html', ['cases']),
  createPages('./src/pages/home.html', './index.html', ['home']),
  createPages('./src/pages/request.html', './brief.html', ['request']),
  createPages('./src/pages/rps-react.html', './rps-react.html', ['index', 'rpsreact']),
]

module.exports = htmlPages
