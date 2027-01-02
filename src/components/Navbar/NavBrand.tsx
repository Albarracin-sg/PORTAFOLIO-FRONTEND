import { Link } from "react-router-dom";

// A new tap must replay the wink even while the hover animation is active.
export function wink(link: HTMLAnchorElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lid = link.querySelector('.brand-blink');
  lid?.animate([
    { opacity: 0 }, { opacity: 1, offset: 0.12 },
    { opacity: 1, offset: 0.65 }, { opacity: 0 }
  ], { duration: 520, easing: 'ease-in-out' });
}

interface NavBrandProps {
  logo: string;
  onClick: () => void;
  className?: string;
}

export function NavBrand({ logo, onClick, className = "h-14 w-auto" }: NavBrandProps) {
  return (
    <div className="flex-shrink-0">
      <Link
        to="/"
        onClick={event => {
          wink(event.currentTarget);
          onClick();
        }}
        className="brand-character cursor-pointer bg-transparent border-none p-0 block"
      >
        <Avatar logo={logo} className={className} />
      </Link>
    </div>
  );
}

export function Avatar({logo, className}:Pick<NavBrandProps,'logo'|'className'>){
  const night=logo.includes('Nigth');
  return <span className="brand-face">
    <img src={logo} alt="Juan Albarracín" className={className} />
    <svg viewBox="0 0 320 320" aria-hidden="true" className="brand-blink">
      <g transform={night?'translate(17 15) scale(.9)':undefined}>
        <path fill="#fff" d="M97 167 Q129 169 159 180 L154 201 L105 196 Z"/>
        <path fill="none" stroke="#060509" strokeWidth="8" strokeLinecap="round" d="M104 188 Q129 169 151 194"/>
      </g>
    </svg>
  </span>
}
