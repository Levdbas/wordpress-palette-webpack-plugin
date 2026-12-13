# WordPress Palette Webpack Plugin

[![MIT License](https://img.shields.io/github/license/Levdbas/wordpress-palette-webpack-plugin?style=flat-square)](LICENSE.md)
[![npm version](https://img.shields.io/npm/v/wordpress-palette-webpack-plugin?style=flat-square)](https://www.npmjs.com/package/wordpress-palette-webpack-plugin)
[![Release Please](https://img.shields.io/github/actions/workflow/status/Levdbas/wordpress-palette-webpack-plugin/release-please.yml?branch=master&label=release-please&style=flat-square)](https://github.com/Levdbas/wordpress-palette-webpack-plugin/actions/workflows/release-please.yml)

A webpack plugin that reads a color map from a Sass file and writes it as the color palette (`settings.color.palette`) of a WordPress [`theme.json`](https://developer.wordpress.org/block-editor/how-to-guides/themes/global-settings-and-styles/) file during the build.

This is a fork of the archived [Palette Webpack Plugin by Roots](https://github.com/roots/palette-webpack-plugin). The Tailwind support, grayscale sorting and Laravel Mix helper of the original are not part of this fork.

## Requirements

- Node.js 22.11 or newer
- webpack 5.70 or newer

## Installation

```bash
npm install --save-dev wordpress-palette-webpack-plugin
```

## Usage

Add the plugin to your webpack config. This example shows the default values:

**webpack.config.js**

```js
const WordPressPaletteWebpackPlugin = require('wordpress-palette-webpack-plugin');

module.exports = {
  plugins: [
    new WordPressPaletteWebpackPlugin({
      output: 'theme.json',
      output_prepend: '',
      sass: {
        path: 'resources/assets/styles/config',
        file: 'variables.scss',
        variable: '$colors',
      },
    }),
  ],
};
```

### Options

| Name             | Type       | Default                            | Description                                                                                                                                                              |
| ---------------- | ---------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `output`         | `{String}` | `'theme.json'`                     | Filename of the generated file. If a file with this name exists in the current working directory, it is read and only its `settings.color.palette` is replaced.          |
| `output_prepend` | `{String}` | `''`                               | Prefix for the emitted asset path, relative to webpack's output path. For example `'../'` to write the file one directory above the output path, next to your theme.     |
| `sass.path`      | `{String}` | `'resources/assets/styles/config'` | Directory of the Sass file, relative to the current working directory.                                                                                                   |
| `sass.file`      | `{String}` | `'variables.scss'`                 | Sass file that defines the color map.                                                                                                                                    |
| `sass.variable`  | `{String}` | `'$colors'`                        | Name of the Sass map variable to read, including the `$`.                                                                                                                |

If the Sass file or the variable is not found, the palette is left empty.

## Output example

```scss
$black: #111;

$colors: (
  'red': #f54242,
  'black': $black,
  'light-gray': #f3f3f3,
);
```

is written as:

```json
{
  "$schema": "https://schemas.wp.org/trunk/theme.json",
  "version": 3,
  "settings": {
    "color": {
      "palette": [
        { "name": "Red", "slug": "red", "color": "#f54242" },
        { "name": "Black", "slug": "black", "color": "#111" },
        { "name": "Light Gray", "slug": "light-gray", "color": "#f3f3f3" }
      ]
    }
  }
}
```

Colors keep the order of the Sass map. The name is the map key in title case and the slug is the key itself.

## Development

```bash
npm ci
npm test
```

`npm test` runs a webpack build with `tests/webpack.config.js` and writes the result to `tests/build/palette.json`.

## License

Released under the [MIT License](LICENSE.md). Originally created by [Roots](https://roots.io).
