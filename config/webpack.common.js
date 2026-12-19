const HtmlWebpackPlugin = require('html-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')
const htmlPages = require('./webpack.pages.js')

const webpack = require('webpack')
const path = require('path')

module.exports = {
  entry: {
    home: './src/javascripts/home.jsx',
    request: './src/javascripts/request.jsx',
    technologies: './src/javascripts/technologies.jsx',
    powerdot: './src/javascripts/powerdot.jsx',
    mobile: './src/javascripts/mobile.jsx',
    services: './src/javascripts/services.js',
    cases: './src/javascripts/cases.js',
    index: './src/javascripts/index.js',
    rpreact: './src/javascripts/rps-game.jsx',
  },
  output: {
    filename: '[name].js',
    path: path.resolve('.', 'docs')
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/i,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react']
          }
        }
      },
      {
        test: /\.css$/,
        exclude: /node_modules/,
        use: [MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader']
      },
      {
        test: /\.html$/i,
        loader: 'html-loader'
      },
      {
        // A file:// document cannot reliably upload a sibling file to WebGL.
        test: /tanker\.webp$/i,
        resourceQuery: /texture/,
        type: 'asset/inline'
      },
      {
        test: /\.(ico|webp|png|jpg|jpeg|gif|svg)$/i,
        resourceQuery: { not: [/texture/] },
        type: 'asset/resource',
        generator: {
          filename: 'images/[hash][ext][query]'
        }
      },
      {
        test: /\.(ttf|otf|woff|woff2)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[hash][ext][query]'
        }
      }
    ]
  },
  plugins: [new MiniCssExtractPlugin(), ...htmlPages],
  optimization: {
    minimizer: ['...', new CssMinimizerPlugin()]
  },
  resolve: {
    fallback: {
      stream: require.resolve('stream-browserify')
    }
  }
}
