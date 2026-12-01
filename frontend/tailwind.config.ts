import type { Config } from "tailwindcss";
// const { nextui } = require("@nextui-org/react");
import { nextui } from "@nextui-org/react";
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens:{
       'smxl':'1440px',
       '3xl' : '1800px',
       '5xl' : '2100px',
       xs: "321px",
       xxsm: "350px",
       xsm: "390px",
       sssm: "530px",
       ssm: "568px",
       sm: "640px",
       md: "768px",
       smlg: "992px",
       lg: "1025px",
    
       xl: "1230px",
       xxl: "1440px",
       xxl1: "1600px",
       xxl2: "1800px",
       xxl3: "1940px",
       xxl4: "2044px",
       xxl5: "2190px",
       xxl6: "2300px",
       xxl7: "2500px",
      },
      fontFamily: {
        banana: ['"Banana-grotesk"', "sans-serif"],
        youth: ['"Youth"', "sans-serif"],
        "dm-serif-display": ['"DM Serif Display"', "serif"],
      },
      width: {
        mobile: "390px",
      },
      borderWidth: {
        "1.5": "1.5px",
      },
      borderColor: {
        basic: "var(--border-color)",
      },
      borderRadius: {
        "20": "20px",
        "70": "70px",
        "32": "32px",
        "1.5": "1.5px",
      },
      colors: {
        cta: "#074A6A",
        "cta-darker": "#022D42",
        secondary: "var(--filtered-btn-secondary)",
        primary: "var(--filtered-btn-active)",
        "light-gray": "var(--light-text)",
        basic: "var(--border-color)",
        bestseller: "var(--bg-bestseller)",
        primary_color:'#022d42',
        
      },
      padding: {
        "15": "60px",
      },
      zIndex: {
        100: "100",
        200: "200",
        300: "300",
        400: "400",
        500: "500",
        999: "999", // Navbar
        1000: "1000", // Listing Individual property
      },
    },
  },
  plugins: [
    nextui({
      themes: {
        light: {
          // ...
          colors: {
            secondary: "#022D42",
          },
        },
      },
    }),

  ],
};
export default config;

