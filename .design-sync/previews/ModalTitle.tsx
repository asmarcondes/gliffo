import React from "react";
import { ModalTitle } from "gliffo-design-system";

// Serif modal heading. Shown on a surface so the type reads correctly.
export const Default = () => (
  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "20px 22px", minWidth: 300 }}>
    <ModalTitle>🎉 Decodificado!</ModalTitle>
  </div>
);
