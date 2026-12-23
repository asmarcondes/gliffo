import React from "react";
import { GlyphPanel } from "gliffo-design-system";

// The game's signature look: overlapping geometric SVG layers, screen-blended.
const Glyph = () => (
  <>
    <svg viewBox="0 0 100 100" style={{ mixBlendMode: "screen" }}><circle cx="42" cy="42" r="30" fill="var(--gc0)" opacity={0.85} /></svg>
    <svg viewBox="0 0 100 100" style={{ mixBlendMode: "screen" }}><rect x="38" y="38" width="44" height="44" rx="6" fill="var(--gc1)" opacity={0.8} /></svg>
    <svg viewBox="0 0 100 100" style={{ mixBlendMode: "screen" }}><polygon points="50,30 78,74 22,74" fill="var(--gc3)" opacity={0.75} /></svg>
  </>
);

export const Daily = () => (
  <div style={{ width: 180 }}>
    <GlyphPanel tag="Glifo do Dia" daily><Glyph /></GlyphPanel>
  </div>
);

export const Yours = () => (
  <div style={{ width: 180 }}>
    <GlyphPanel tag="Seu Glifo"><Glyph /></GlyphPanel>
  </div>
);

export const SideBySide = () => (
  <div style={{ display: "flex", gap: 12 }}>
    <div style={{ width: 150 }}><GlyphPanel tag="Glifo do Dia" daily><Glyph /></GlyphPanel></div>
    <div style={{ width: 150 }}><GlyphPanel tag="Seu Glifo"><Glyph /></GlyphPanel></div>
  </div>
);
