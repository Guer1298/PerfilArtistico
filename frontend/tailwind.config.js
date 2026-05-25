/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "Myriad Pro", "system-ui", "sans-serif"]
      },
      colors: {
        brand: {
          green:       "#16A44C",
          greenDark:   "#0F1F17",
          greenDeep:   "#102016",
          greenLight:  "#43AF64",
          greenSoft:   "#5DB87B",
          mint:        "#98D0A9",
          mintLight:   "#E4F7EB",
          orange:      "#EC8437",
          gold:        "#F7AA00",
          ink:         "#102016",
          dark:        "#0F1F17",
          muted:       "#5F7167",
          surface:     "#FFFFFF",
          bg:          "#F8FBF9",
          bgGreen:     "#E4F7EB",
          bgDark:      "#0F1F17",
          surfaceDark: "#13291D",
          border:      "#D8EBDD"
        }
      },
      backgroundImage: {
        "brand-hero":  "linear-gradient(135deg, #0F1F17 0%, #164B2A 52%, #16A44C 100%)",
        "brand-green": "linear-gradient(135deg, #16A44C 0%, #43AF64 50%, #98D0A9 100%)",
        "brand-warm":  "linear-gradient(135deg, #16A44C 0%, #EC8437 100%)",
        "brand-gold":  "linear-gradient(135deg, #43AF64 0%, #F7AA00 100%)",
        "brand-play":  "linear-gradient(135deg, #0F1F17 0%, #16A44C 48%, #EC8437 100%)"
      },
      boxShadow: {
        soft:   "0 2px 8px rgba(16,32,22,0.07), 0 8px 24px rgba(16,32,22,0.05)",
        card:   "0 1px 3px rgba(16,32,22,0.06), 0 4px 16px rgba(16,32,22,0.06)",
        hover:  "0 4px 16px rgba(22,164,76,0.14), 0 8px 32px rgba(16,32,22,0.08)",
        green:  "0 4px 20px rgba(22,164,76,0.25)",
        orange: "0 4px 20px rgba(236,132,55,0.25)"
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.25rem",
        "4xl": "2rem"
      },
      animation: {
        "fade-in":  "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out"
      },
      keyframes: {
        fadeIn:  { from: { opacity: "0" },                                 to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(12px)" },  to: { opacity: "1", transform: "translateY(0)" } }
      }
    }
  },
  plugins: []
};
