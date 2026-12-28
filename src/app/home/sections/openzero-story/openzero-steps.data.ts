export interface OpenzeroStep {
  /** Its title, text and picture description are under `openzero.steps.<key>` in the dictionaries. */
  key: string;
  icon: string;
  accent: string;
  /** The Mochi step has no screenshot; it shows `app-mochi-pairing` instead. */
  image?: { src: string; width: number; height: number };
}

const coreBrain = { src: 'assets/openzero/core-brain.webp', width: 1425, height: 662 };

export const openzeroSteps: readonly OpenzeroStep[] = [
  {
    key: 'mission', icon: 'fa-solid fa-crosshairs', accent: '#85adff',
    image: { src: 'assets/openzero/welcome.webp', width: 1459, height: 895 }
  },
  { key: 'plan', icon: 'fa-solid fa-diagram-project', accent: '#b6a0ff', image: coreBrain },
  {
    key: 'build', icon: 'fa-solid fa-terminal', accent: '#85caff',
    image: { src: 'assets/openzero/office-desks.webp', width: 1481, height: 846 }
  },
  {
    key: 'review', icon: 'fa-solid fa-code-branch', accent: '#82dfca',
    image: { src: 'assets/openzero/editor.webp', width: 1600, height: 902 }
  },
  { key: 'context', icon: 'fa-solid fa-layer-group', accent: '#def1aa', image: coreBrain },
  { key: 'mochi', icon: 'fa-solid fa-mobile-screen', accent: '#f9b7dd' }
];
