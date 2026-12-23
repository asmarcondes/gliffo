import React from "react";
import { ConfigRow, ConfigDivider, Toggle } from "gliffo-design-system";

// ConfigDivider is the thin separator used between rows in the settings sheet.
// Shown in context so its role is legible.
export const BetweenRows = () => (
  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "4px 14px", minWidth: 300 }}>
    <ConfigRow icon="🔊" label="Sons" sub="Ativado" control={<Toggle checked onChange={() => {}} />} />
    <ConfigDivider />
    <ConfigRow icon="🔥" label="Modo Difícil" sub="Desativado" control={<Toggle checked={false} onChange={() => {}} />} />
  </div>
);
