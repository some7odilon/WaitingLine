// const config = {
//   plugins: ["@tailwindcss/postcss"],
// };

import daisyui from 'daisyui';
import themes from 'daisyui/theme/object';

// export default config;


/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
  daisyui:{
    themes:["retro", "cyberpunk",'synthwave', 'aqua', 'forest']
  }
};
export default config;