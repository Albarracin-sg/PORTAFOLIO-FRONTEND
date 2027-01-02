import { useTranslation } from 'react-i18next';
import { useId } from 'react';
import { catImages } from '@/assets/stack/cats';

// The light and dark drawings have different registration on the 500px canvas.
function features(index:number, night:boolean) {
  switch(index) {
    case 0: return { motion:'stat-sniff', cut:'M155 220H285V355H155Z' };
    case 1: return {
      motion:'stat-sleep',
      cut:night
        ? 'M115 255H390V312H158L115 294Z'
        : 'M103 280H400V341H148L103 320Z',
    };
    case 2: return { motion:'stat-watch', cut:'M139 208H202V270H139Z M290 218H350V275H290Z' };
    default: return {
      motion:'',
      cut:night
        ? 'M45 227H166V331L90 359H45Z M321 174H457V292H321Z'
        : 'M55 222H174V318L85 350H55Z M307 182H445V284H307Z',
    };
  }
}

export function StatFriend({index,night}:{index:number;night:boolean}) {
  const {i18n} = useTranslation();
  const labels = i18n.language.startsWith('es')
    ? ['Hacer que el oso olfatee','Hacer parpadear al gato','Mover la mirada del gato','Mover los bigotes del gato']
    : ['Make the bear sniff','Make the cat blink','Move the cat’s eyes','Twitch the cat’s whiskers'];
  const id = useId().replace(/:/g,'');
  const {cut,motion} = features(index,night);
  const image = <image href={night ? catImages[index].night : catImages[index].day} width="500" height="500" />;
  return (
    <button type="button" aria-label={labels[index]} data-friend={index}
      onClick={event=>{
        // Jump to the expressive part of the idle loop, including on repeat taps.
        const start = [480,1272,480,456][index];
        for (const animation of event.currentTarget.getAnimations({subtree:true})) {
          if (animation instanceof CSSAnimation) {
            animation.currentTime = start;
            animation.play();
          }
        }
      }}
      className={`stat-friend cursor-pointer rounded-full absolute bottom-0 right-0 opacity-80 transition-opacity group-hover:opacity-100 ${index === 3 ? 'size-24 sm:size-32' : 'size-20 sm:size-24'}`}>
      <svg viewBox="0 0 500 500" aria-hidden="true" className="size-full">
      <defs>
        <clipPath id={id+'base'}><path clipRule="evenodd" d={'M0 0H500V500H0Z '+cut} /></clipPath>
        <clipPath id={id+'detail'}><path d={cut} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}base)`}>{image}</g>
      {motion ? (
        <g className={motion+(night?' night':'')} clipPath={`url(#${id}detail)`}>{image}</g>
      ) : (
        <g fill="none" stroke={night?'white':'#080808'} strokeWidth="11" strokeLinecap="round">
          <path d={night?'M121 221Q105 290 116 353 M397 169Q420 242 417 300':'M131 216Q114 275 123 338 M379 178Q396 229 397 289'} />
          <path className="stat-whiskers" style={{transformOrigin:'30% 56%'}}
            d={night?'M151 266Q119 249 88 243 M148 278L71 288 M148 308Q117 319 87 341':'M158 263L96 239 M154 280L84 283 M152 300L98 328'} />
          <path className="stat-whiskers right" style={{transformOrigin:'69% 51%'}}
            d={night?'M336 249L385 203 M361 261L424 221 M370 278L436 273':'M322 246L367 202 M344 257L404 220 M352 272L414 267'} />
        </g>
      )}
      </svg>
    </button>
  );
}
