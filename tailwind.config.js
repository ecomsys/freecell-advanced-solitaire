/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./rules.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      screens: {
        null: "0",
        mob: "28.4375rem",
        xs: "35.5rem",
        sm: "45.125rem",
        md: "55rem",
        lg: "65rem",
        xl: "80rem",
      },
      spacing: {
        safe: "env(safe-area-inset-top)",
        "safe-bottom": "env(safe-area-inset-bottom)",
      },
      // ФИКСИРОВАННЫЕ РАЗМЕРЫ КАРТ ПО БРЕЙКПОИНТАМ
      width: {        
        "card-null": "4rem",
        "card-xs": "3rem",
        "card-sm": "4rem",
        "card-md": "5rem",
        "card-lg": "6rem",
        "card-xl": "7rem",
      },
      height: {        
        "card-null": "6rem",
        "card-xs": "4.5rem",
        "card-sm": "6rem",
        "card-md": "7.5rem",
        "card-lg": "9rem",
        "card-xl": "10.5rem",
      },
    },
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        xs: "1rem",
        sm: "1.5rem",
        md: "2rem",
        lg: "3rem",
        xl: "4rem",
      },
    },
  },
  plugins: [],
};
