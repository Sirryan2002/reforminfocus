import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    // Test mocks and the CommonJS Jest config don't need strict typing.
    files: ["__tests__/**", "jest.config.js", "jest.setup.js"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    // React Compiler rules added in eslint-config-next 16.5. The existing admin
    // pages break them in harmless ways (e.g. calling a fetch function in
    // useEffect above where it's defined); warn until they're refactored.
    rules: {
      "react-hooks/immutability": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/static-components": "warn",
    },
  },
  { ignores: [".next/**", "node_modules/**", "coverage/**", "next-env.d.ts", "data-analysis/**", "dev_docs/**"] },
];

export default eslintConfig;
