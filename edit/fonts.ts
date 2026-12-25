// Fonts offered in the editor. loadFont also makes a render wait until the font is there.
import * as Caveat from '@remotion/google-fonts/Caveat';
import * as DMSans from '@remotion/google-fonts/DMSans';
import * as Geist from '@remotion/google-fonts/Geist';
import * as InstrumentSerif from '@remotion/google-fonts/InstrumentSerif';
import * as InterTight from '@remotion/google-fonts/InterTight';
import * as JetBrainsMono from '@remotion/google-fonts/JetBrainsMono';
import * as Manrope from '@remotion/google-fonts/Manrope';
import * as Newsreader from '@remotion/google-fonts/Newsreader';
import * as PlusJakartaSans from '@remotion/google-fonts/PlusJakartaSans';
import * as SpaceGrotesk from '@remotion/google-fonts/SpaceGrotesk';

type Font = { loadFont: (style: 'normal', o: { weights: string[]; subsets: string[] }) => unknown };
const ALL = [400, 500, 600, 700];
const LIST: Record<string, [unknown, number[]]> = {
  'Inter Tight': [InterTight, ALL], 'Plus Jakarta Sans': [PlusJakartaSans, ALL], Geist: [Geist, ALL], 'DM Sans': [DMSans, ALL], Manrope: [Manrope, ALL], 'Space Grotesk': [SpaceGrotesk, ALL],
  'Instrument Serif': [InstrumentSerif, [400]], Newsreader: [Newsreader, ALL], 'JetBrains Mono': [JetBrainsMono, ALL], Caveat: [Caveat, ALL],
};
export const FONTS: Record<string, number[]> = Object.fromEntries(Object.entries(LIST).map(([name, [, weights]]) => [name, weights]));
const loaded = new Set<string>();
export const loadFilmFont = (name: string) => {
  if (loaded.has(name) || !LIST[name]) return;
  loaded.add(name);
  (LIST[name][0] as Font).loadFont('normal', { weights: LIST[name][1].map(String), subsets: ['latin'] });
};
