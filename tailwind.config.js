// Where the Openzero story on Home is a scroll scene: it has to fit below the fixed navbar, and visitors who
// ask for less motion never get it.
const scene = [
  '(min-width: 992px) and (min-height: 600px)',
  '(min-width: 768px) and (max-width: 991.98px) and (min-height: 900px)',
].map(size => `${size} and (prefers-reduced-motion: no-preference)`).join(', ');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Bootstrap marks its utilities !important; without this it overrides same-named Tailwind classes.
  important: true,
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      // Named by role, not by shade: each theme in src/styles.scss gives these its own values.
      colors: {
        ...Object.fromEntries(
          ['page', 'page-alt', 'surface', 'surface-2', 'ink', 'copy-strong', 'copy', 'faint',
            'accent', 'accent-soft', 'accent-pale', 'accent-2', 'accent-3', 'on-accent', 'bar']
            .map(name => [name, `rgb(var(--${name}) / <alpha-value>)`])
        ),
        card: 'var(--card)',
      },
      // Arabic letters are not in these display fonts, so they fall through to the site's normal font.
      fontFamily: {
        brand: ['"Franklin Gothic Medium"', '"Arial Narrow"', 'Arial', 'sans-serif'],
        merienda: ['Merienda', '"Segoe UI"', 'Tahoma', 'sans-serif'],
        slackside: ['"Slackside One"', '"Segoe UI"', 'Tahoma', 'sans-serif'],
      },
      keyframes: {
        wave: {
          '0%, 50%, 100%': { transform: 'rotate(0deg)' },
          '10%': { transform: 'rotate(-20deg)' },
          '20%': { transform: 'rotate(10deg)' },
          '30%': { transform: 'rotate(-10deg)' },
          '40%': { transform: 'rotate(5deg)' },
        },
        heartbeat: {
          '0%, 60%, 100%': { transform: 'scale(1)' },
          '30%': { transform: 'scale(1.16)' },
        },
        blink: { '50%': { opacity: '0' } },
        float: { '50%': { transform: 'translateY(-10px)' } },
        toast: { from: { opacity: '0', transform: 'translate(-50%, 20px)' } },
        meteor: {
          '0%': { transform: 'rotate(215deg) translateX(0)', opacity: '1' },
          '70%': { opacity: '1' },
          '100%': { transform: 'rotate(215deg) translateX(-500px)', opacity: '0' },
        },
      },
      animation: {
        wave: 'wave 2s ease-in-out infinite',
        heartbeat: 'heartbeat 1.6s ease-in-out infinite',
        blink: 'blink 0.8s steps(1) infinite',
        float: 'float 4s ease-in-out infinite',
        toast: 'toast 0.3s ease-out',
        meteor: 'meteor var(--meteor-time) linear var(--meteor-delay) infinite both',
      },
    },
  },
  plugins: [
    ({ addVariant }) => {
      // Touch screens keep a tapped link "hovered"; put this before hover: where that would show.
      addVariant('can-hover', '@media (hover: hover)');
      // Phones held sideways.
      addVariant('short', '@media (max-height: 480px)');
      // The `group` is hovered or has keyboard focus. Touch screens can't hover, so there it always applies.
      addVariant('group-reveal', [':merge(.group):hover &', ':merge(.group):has(:focus-visible) &', '@media (hover: none)']);

      // Later ones win: wide screens, then little width or height, then portrait tablets (one column).
      addVariant('scene', `@media ${scene}`);
      addVariant('scene-wide', `@media ${scene} { @media (min-width: 1200px) }`);
      addVariant('scene-tight', `@media ${scene} { @media (max-width: 991.98px), (max-height: 820px) }`);
      addVariant('scene-column', `@media ${scene} { @media (max-width: 991.98px) }`);
    },
  ],
}

