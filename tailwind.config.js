const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  content: ['./app/**/*.tsx', './components/**/*.tsx'],
  theme: { extend: {
    colors: { bg: v('bg'), card: v('card'), ink: v('ink'), mute: v('mute'), line: v('line'), accent: v('accent'), on: v('on') },
    fontFamily: { display: ['Sora', 'sans-serif'], sans: ['Inter', 'sans-serif'] },
  } },
};
