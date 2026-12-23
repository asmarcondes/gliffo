import React from "react";
import { IconButton } from "gliffo-design-system";

const KeyIcon = () => (
  <svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4" /><path d="M12 11l8-8M18 6l2 2M15 9l2 2" /></svg>
);
const StatsIcon = () => (
  <svg viewBox="0 0 24 24"><rect x="3" y="12" width="4" height="9" rx="1" /><rect x="10" y="7" width="4" height="14" rx="1" /><rect x="17" y="3" width="4" height="18" rx="1" /></svg>
);
const HelpIcon = () => (
  <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 015 0c0 2-2.5 2.5-2.5 4" /><circle cx="12" cy="17" r=".5" fill="currentColor" /></svg>
);

export const Default = () => <IconButton title="Estatísticas"><StatsIcon /></IconButton>;
export const Accent = () => <IconButton accent title="Chave Decodificadora"><KeyIcon /></IconButton>;
export const WithDot = () => (
  <IconButton accent dot title="Chave disponível"><KeyIcon /></IconButton>
);
export const HeaderRow = () => (
  <div style={{ display: "flex", gap: 4, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "8px 12px" }}>
    <IconButton accent dot title="Chave"><KeyIcon /></IconButton>
    <IconButton title="Estatísticas"><StatsIcon /></IconButton>
    <IconButton title="Ajuda"><HelpIcon /></IconButton>
  </div>
);
