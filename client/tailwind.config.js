/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          500: "#2563eb",
          600: "#1d4ed8",
          700: "#1e3a8a"
        },
        accent: {
          50: "#fff7ed",
          100: "#ffedd5",
          500: "#f97316",
          600: "#ea580c"
        }
      },
      boxShadow: {
        soft: "0 24px 60px -28px rgba(15, 23, 42, 0.18)",
        glow: "0 20px 50px -20px rgba(37, 99, 235, 0.35)"
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top right, rgba(37,99,235,0.12), transparent 28%), linear-gradient(135deg, rgba(255,255,255,0.95), rgba(239,246,255,0.92))",
        "hero-grid-dark":
          "radial-gradient(circle at top right, rgba(59,130,246,0.24), transparent 28%), linear-gradient(135deg, rgba(15,23,42,0.96), rgba(2,6,23,0.92))"
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        shimmer: "shimmer 1.8s linear infinite"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      }
    }
  },
  plugins: []
};
