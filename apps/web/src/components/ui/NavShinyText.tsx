'use client';

import { useEffect, useState } from 'react';
import ShinyText from './ShinyText';

/** ShinyText with colours that follow the light/dark theme (the effect parses real colour values, not CSS vars). */
export function NavShinyText({ text }: { text: string }) {
  const [light, setLight] = useState(false);

  useEffect(() => {
    const read = () => setLight(document.documentElement.getAttribute('data-theme') === 'light');
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  return (
    <ShinyText
      text={text}
      color={light ? '#5d574b' : '#a7a9ae'}
      shineColor={light ? '#8f6a1f' : '#ffffff'}
      speed={2.4}
      shineWidth={45}
      delay={0.6}
    />
  );
}
