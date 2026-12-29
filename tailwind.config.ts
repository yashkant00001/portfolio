import type { Config } from 'tailwindcss';
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#080a0f", panel: "#10151b", accent: "#b7fa8b" } } },
  plugins: [],
};
export default config;
