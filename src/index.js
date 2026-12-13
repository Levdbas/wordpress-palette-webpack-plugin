const fs = require('fs');
const _ = require('lodash');
const sassVars = require('get-sass-vars');
const sass = require('sass');
class WordPressPaletteWebpackPlugin {
  /**
   * Register the component.
   *
   * @param {Object} options
   */
  constructor(options) {
    this.options = _.merge(
      {
        output: 'theme.json',
        output_prepend: '',
        wp_theme_json: true,
        blacklist: ['transparent', 'inherit'],
        pretty: false,
        sass: {
          path: 'resources/assets/styles/config',
          file: 'variables.scss',
          variable: '$colors',
        },
      },
      options || {}
    );

    this.palette = this.sass();
  }

  process_wp_theme_json(palette, theme_json_file) {
    if (fs.existsSync(theme_json_file)) {
      let rawdata = fs.readFileSync(theme_json_file);
      var theme_json = JSON.parse(rawdata);
    } else {
      var theme_json = {
        "$schema": "https://schemas.wp.org/trunk/theme.json",
        version: 3,
        settings: {
          color: {},
        },
      };
    }

    if ('undefined' == typeof theme_json.settings) theme_json.settings = {};
    if ('undefined' == typeof theme_json.settings.color)
      theme_json.settings.color = {};

    theme_json.settings.color.palette = palette;
    return theme_json;
  }

  /**
   * Add Palette to the webpack build process.
   *
   * @param {Object} compiler
   */
  apply(compiler) {
    const theme_json_file =
      this.options.output == 'theme.json'
        ? './theme.json'
        : './' + this.options.output;
    // Merge the palette into the theme.json structure.
    var palette = JSON.stringify(
      this.process_wp_theme_json(this.palette, theme_json_file),
      null,
      2
    );


    let output_path = this.options.output_prepend + this.options.output;

    if (compiler.hooks) {
      compiler.hooks.thisCompilation.tap(
        this.constructor.name,
        (compilation) => {
          Object.assign(compilation.assets, {
            [output_path]: {
              source() {
                return palette;
              },
              size() {
                return palette.length;
              },
            },
          });
        });
    }

  }

  /**
   * Fetch and parse Sass theme colors if they are available.
   */
  sass() {
    if (!this.options.sass || !this.options.sass.file) {
      return;
    }

    const paths = this.options.sass.path
      ? _.endsWith('/', this.options.sass.path)
        ? this.options.sass.path
        : [this.options.sass.path, '/'].join('')
      : null;

    let file = null;
    if (this.exists([paths, this.options.sass.file].join(''))) {

      file = [paths, this.options.sass.file].join('');
    }

    if (!file) {
      return;
    }

    // run the async function and wait for the result before returning


    const css = fs.readFileSync(file);
    var colors = sassVars.sync(css,
      {
        sassOptions: {
          quietDeps: true,
          logger: sass.Logger.silent,
        },
      }
    );

    colors = colors[this.options.sass.variable];

    if (!colors) {
      return;
    }

    return Object.keys(colors).map((key) => {
      return this.transform(key, colors[key]);
    });
  }

  /**
   * Transform a color key and value into a more descriptive object.
   *
   * @param {String}  key
   * @param {String}  value
   * @param {Boolean} isSass
   */
  transform(key, value) {
    return {
      name: this.title(key),
      slug: key,
      color: value,
    };

  }

  /**
   * Returns a title cased string.
   *
   * @param {String} value
   * @param {String} description
   */
  title(value, description) {
    value = _.startCase(_.camelCase(value));

    return (
      value + (!_.isEmpty(description) ? ` (${this.title(description)})` : '')
    );
  }

  /**
   * Checks if a file exists.
   *
   * @param {String|Array} files
   */
  exists(files) {
    if (Array.isArray(files) && files.length) {
      return (this.options.sass.files =
        files.filter((file) => {
          return fs.existsSync(file);
        }) || false);
    }

    return fs.existsSync(files);
  }

}

module.exports = WordPressPaletteWebpackPlugin;
