import next from "eslint-config-next";

export default [
  ...next,
  { ignores: [".next/**", "node_modules/**", "L*/**", "lessons/**", "src/**", "samples/**", "docs/**", "scripts/**", "tests/**", "next-env.d.ts"] },
  // The lesson files use effects that sync state from props on purpose; keep lint useful, not noisy.
  { rules: { "react-hooks/set-state-in-effect": "off", "react-hooks/purity": "off", "react-hooks/refs": "off", "react-hooks/immutability": "off", "react-hooks/static-components": "off", "react-hooks/use-memo": "off" } },
  // Boundaries: content is plain data and may not import app code; features may not import other features' UI or routes.
  { files: ["content/**"], rules: { "no-restricted-imports": ["error", { patterns: [{ group: ["@/features/*", "@/components/*", "@/app/*", "@/lib/*", "@/lab/*", "react", "next/*"], message: "content/ must stay plain data (zod + types only)" }] }] } },
  { files: ["features/progress/**", "features/review/schedule.ts", "features/search/search.ts"], rules: { "no-restricted-imports": ["error", { patterns: [{ group: ["react", "next/*", "@/components/*", "@/app/*"], message: "pure feature logic must not import UI" }] }] } },
];
