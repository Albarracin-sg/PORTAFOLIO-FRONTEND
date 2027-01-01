import {useEffect, useRef, useState} from "react";
import { Link, useLocation } from "react-router-dom";

interface NavItem {
  key: string;
  label: string;
  isRoute?: boolean;
}

interface NavLinksProps {
  items: NavItem[];
  currentPage: string;
}

export function NavLinks({ items, currentPage }: NavLinksProps) {
  const {pathname}=useLocation();
  const [visible,setVisible]=useState(currentPage);
  const rail=useRef<HTMLDivElement>(null);
  const selected=pathname==='/'?visible:currentPage;
  useEffect(()=>{
    if(pathname!=='/') return;
    const update=()=>{
      const sections=document.querySelectorAll('main > section[id]');
      let key='home';
      sections.forEach(el=>{if(el.getBoundingClientRect().top<=innerHeight*.36) key=el.id});
      setVisible(key);
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)};
  },[pathname]);
  useEffect(()=>{
    const bar=rail.current!;
    const position=()=>{
      const link=bar.querySelector<HTMLElement>('[aria-current]');
      if(!link) return;
      bar.style.setProperty('--tab-left',link.offsetLeft+'px');
      bar.style.setProperty('--tab-width',link.offsetWidth+'px');
    };
    const observer=new ResizeObserver(position);
    observer.observe(bar);
    position();
    return ()=>observer.disconnect();
  },[selected,items]);
  return (
    <div className="hidden md:block">
      <div ref={rail} className="pill-rail ml-10 flex items-baseline gap-x-8">
        {items.map((item) => (
          <Link
            key={item.key}
            aria-current={selected===item.key?'location':undefined}
            to={item.isRoute ? `/${item.key}` : `/#${item.key}`}
            className={`relative cursor-pointer px-3 py-2 text-sm transition-colors after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-[calc(100%-1.5rem)] after:-translate-x-1/2 after:rounded-full after:bg-violet-500 after:transition-transform after:duration-300 ${
              currentPage === item.key || (currentPage === 'home' && item.key === 'home')
                ? "text-primary after:scale-x-100"
                : "text-muted-foreground after:scale-x-0 hover:text-primary hover:after:scale-x-100"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
