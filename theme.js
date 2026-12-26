// कुंपळ न्यूज theme: crimson pink, black and white, taken from the logo.
// Change the shades here to recolour the whole site.
const brand = { 50: "#fff0f6", 100: "#ffe0ec", 200: "#ffc2da", 300: "#ff94bc", 400: "#f9559a", 500: "#ec1e79",
  600: "#d80f64", 700: "#b80a53", 800: "#8f0c44", 900: "#22040f" };
tailwind.config = { ...(tailwind.config || {}), theme: { extend: { colors: { indigo: brand, blue: brand, purple: brand } } } };
const style = document.createElement("style");
style.textContent = `
  header.sticky, header.bg-indigo-700, footer { background: #0b0508 !important; color: #fff; border-bottom: 3px solid #ec1e79; }
  header.sticky > .container .text-gray-800, header.sticky > .container .text-gray-500 { color: #fff !important; }
  section.bg-indigo-700 { background: radial-gradient(circle at 50% 0%, #b80a53, #22040f 70%, #0b0508) !important; }
  .category-badge { background: #ffe0ec !important; color: #8f0c44 !important; }
  .category-badge.selected { background: #b80a53 !important; color: #fff !important; }
`;
document.head.appendChild(style);
