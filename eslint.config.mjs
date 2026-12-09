import next from "eslint-config-next";

export default [
  ...next,
  { ignores: [".next/**", "node_modules/**", "L*/**", "lessons/**", "src/**", "samples/**", "docs/**", "scripts/**", "tests/**", "next-env.d.ts"] },
  // The lesson files use effects that sync state from props on purpose; keep lint useful, not noisy.
  { rules: { "react-hooks/set-state-in-effect": "off", "react-hooks/purity": "off", "react-hooks/refs": "off", "react-hooks/immutability": "off", "react-hooks/static-components": "off", "react-hooks/use-memo": "off" } },
];
