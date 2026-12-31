const preset = require('jest-expo/jest-preset');

module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.js'],
  // The plural rules are published as modules, which Jest can't read without a transform.
  transformIgnorePatterns: preset.transformIgnorePatterns.map((pattern) =>
    pattern.replace('node_modules/(?!', 'node_modules/(?!@formatjs/|'),
  ),
};
