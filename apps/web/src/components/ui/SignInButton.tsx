'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import SpecularButton from './SpecularButton';

/** Specular-light "Sign in" button; colours follow the light/dark theme (the shader needs real colour values). */
export function SignInButton({ label, large }: { label: string; large?: boolean }) {
  const router = useRouter();
  const [light, setLight] = useState(false);

  useEffect(() => {
    const read = () => setLight(document.documentElement.getAttribute('data-theme') === 'light');
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  return (
    <SpecularButton
      size={large ? 'lg' : 'sm'}
      radius={large ? 26 : 22}
      tint={light ? '#17130a' : '#ffffff'}
      tintOpacity={light ? 0.05 : 0.05}
      textColor={light ? '#17130a' : '#f5f5f5'}
      lineColor={light ? '#8f6a1f' : '#ffffff'}
      baseColor={light ? '#a89a78' : '#525252'}
      idleIntensity={0.35}
      proximity={250}
      style={large ? { minHeight: 52, padding: '0 28px', fontWeight: 600 } : { minHeight: 44, padding: '0 20px', fontWeight: 600 }}
      onClick={() => router.push('/login')}
    >
      {label}
    </SpecularButton>
  );
}
