import path from "path";

export default {
  content: [
    path.join(import.meta.dirname, "app/**/*.{js,jsx,ts,tsx}"),
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
