'use client';

import { useEffect, useRef } from 'react';

const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`;
const FRAG = `precision mediump float;
varying vec2 vUv;
uniform float uTime, uSpeed, uScale, uRotation, uNoise, uLight;
uniform vec3 uColor;
const float e = 2.71828182845904523536;
float noise(vec2 t){ vec2 r = e*sin(e*t); return fract(r.x*r.y*(1.0+t.x)); }
vec2 rot(vec2 uv, float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c)*uv; }
void main(){
  float rnd = noise(gl_FragCoord.xy);
  vec2 uv = rot(vUv*uScale, uRotation);
  vec2 tex = uv*uScale;
  float tOff = uSpeed*uTime;
  tex.y += 0.03*sin(8.0*tex.x - tOff);
  float pat = 0.6 + 0.4*sin(5.0*(tex.x+tex.y+cos(3.0*tex.x+5.0*tex.y)+0.02*tOff)+sin(20.0*(tex.x+tex.y-0.1*tOff)));
  vec4 col = vec4(uColor,1.0)*vec4(pat) - rnd/15.0*uNoise;
  if (uLight > 0.5) {
    vec3 cream = vec3(0.965,0.953,0.918);
    vec3 gold = vec3(0.87,0.76,0.52);
    col = vec4(mix(cream, gold, (1.0-pat)*0.5) - rnd/60.0*uNoise, 1.0);
  }
  col.a = 1.0;
  gl_FragColor = col;
}`;

/** Raw-WebGL port of the React Bits "Silk" shader. Pauses offscreen; one static frame under reduced motion. */
export function Silk({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('webgl');
    if (!ctx) return;
    const gl: WebGLRenderingContext = ctx;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const k = 0.42;
    gl.uniform3f(u('uColor'), (198 / 255) * k, (161 / 255) * k, (91 / 255) * k);
    gl.uniform1f(u('uSpeed'), 4);
    gl.uniform1f(u('uScale'), 1);
    gl.uniform1f(u('uRotation'), 0.35);
    gl.uniform1f(u('uNoise'), 1.2);

    const setTheme = () => gl.uniform1f(u('uLight'), document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0);
    setTheme();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mo = new MutationObserver(() => {
      setTheme();
      if (reduced) draw(2000);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    function draw(t: number) {
      gl.uniform1f(u('uTime'), t / 1000 / 8);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    resize();
    window.addEventListener('resize', resize);
    if (reduced) {
      draw(2000);
      return () => {
        mo.disconnect();
        window.removeEventListener('resize', resize);
      };
    }

    let raf = 0;
    let visible = true;
    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
