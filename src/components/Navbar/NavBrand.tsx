import { Link } from "react-router-dom";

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
        onClick={onClick}
        className="brand-character cursor-pointer bg-transparent border-none p-0 block"
      >
        <span className="brand-face">
          <img src={logo} alt="Juan Albarracín" className={className} />
          <svg viewBox="0 0 320 320" aria-hidden="true" className="brand-blink">
            <g transform={logo.includes('Nigth') ? 'translate(17 15) scale(.9)' : undefined}>
              <path fill="white" d="M99 169 Q130 172 158 182 L155 198 L104 194 Z M195 185 Q220 186 247 195 L239 213 L197 209 Z" />
              <path fill="none" stroke="black" strokeWidth="5" strokeLinecap="round" d="M106 178 Q128 194 151 185 M201 195 Q221 209 238 199" />
            </g>
          </svg>
        </span>
      </Link>
    </div>
  );
}
