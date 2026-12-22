// Colours and the bits of shader every scene shares. The three brand colours come straight from the logo.
const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
export const HEX = { ink: '#0a0f19', ice: '#a9c6d8', foam: '#e6e9e9', abyss: '#04070d', steel: '#16283a', blue: '#33678a' };
export const LIN = Object.fromEntries(Object.entries(HEX).map(([k, v]) => [k, lin(v)]));
const def = (n, c) => `#define ${n} vec3(${c.map(x => x.toFixed(5)).join(',')})\n`;

export const COMMON = Object.entries(LIN).map(([k, v]) => def(k.toUpperCase(), v)).join('') + /* glsl */`
#define PI 3.14159265
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
vec3 toS(vec3 c){ c = clamp(c, 0., 1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
// what a scale sends back as more and more light finds the right angle: nothing, blue, ice, foam
vec3 irid(float t){
  vec3 c = mix(ABYSS, STEEL, smoothstep(0., .16, t));
  c = mix(c, BLUE, smoothstep(.10, .42, t));
  c = mix(c, ICE, smoothstep(.34, .86, t));
  return mix(c, FOAM, smoothstep(.95, 1.7, t));
}
`;
