'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IconButton } from './Button';

export function ThemeToggle() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.getAttribute('data-theme') === 'light');
  }, []);

  const toggle = () => {
    const next = !light;
    setLight(next);
    if (next) document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    try {
      localStorage.setItem('float_theme', next ? 'light' : 'dark');
    } catch {}
  };

  return (
    <IconButton aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} onClick={toggle}>
      {light ? <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} /> : <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} />}
    </IconButton>
  );
}
