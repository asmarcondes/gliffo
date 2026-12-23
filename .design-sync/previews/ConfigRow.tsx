import React from "react";
import { ConfigRow, ConfigDivider, Toggle } from "gliffo-design-system";

const Card = ({ children }: { children: React.ReactNode }) => (
  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "4px 14px", minWidth: 300 }}>
    {children}
  </div>
);

export const WithToggle = () => (
  <Card>
    <ConfigRow icon="🌙" label="Tema escuro" sub="Ativado" control={<Toggle checked onChange={() => {}} />} />
  </Card>
);

export const WithChevron = () => (
  <Card>
    <ConfigRow icon="🎯" label="Modo Prática" sub="Palavra aleatória, sem afetar stats" chevron />
  </Card>
);

export const Settings = () => (
  <Card>
    <ConfigRow icon="🌙" label="Tema escuro" sub="Ativado" control={<Toggle checked onChange={() => {}} />} />
    <ConfigDivider />
    <ConfigRow icon="🔥" label="Modo Difícil" sub="Desativado" control={<Toggle checked={false} onChange={() => {}} />} />
    <ConfigDivider />
    <ConfigRow icon="🎵" label="SomaFM" sub="Rádio ambient ao vivo — 5 canais" chevron />
  </Card>
);
