export default {
  ignoreFiles: [
    "**/node_modules/**",
    "dist/**",
    ".astro/**",
    "storybook-static/**",
    "mockups/**",
    "prototypes/**",
    "src/styles/fonts/**",
  ],
  rules: {
    "selector-class-pattern": [
      "^(?:(?:is|has)-[a-z0-9-]+|sr-only|[a-z][a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?)$",
      {
        resolveNestedSelectors: true,
        message:
          "Class selector '%s' must follow BEM or state/a11y helpers (is-*, has-*, sr-only) with no single-letter prefixes.",
      },
    ],
    "keyframes-name-pattern": [
      "^fx-[a-z0-9]+(?:-[a-z0-9]+)*$",
      {
        message: "Keyframes '%s' must be namespaced with 'fx-' in kebab-case.",
      },
    ],
    "custom-property-pattern": [
      "^[a-z][a-z0-9-]*$",
      {
        message: "Custom property '--%s' must be lowercase kebab-case.",
      },
    ],
    "selector-max-id": 0,
  },
};
