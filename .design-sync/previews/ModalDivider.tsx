import React from "react";
import { ModalTitle, ModalDivider, CountdownBlock } from "gliffo-design-system";

// Horizontal rule separating modal sections.
export const Default = () => (
  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "20px 22px", minWidth: 300 }}>
    <ModalTitle>Não foi dessa vez</ModalTitle>
    <ModalDivider />
    <CountdownBlock time="08:42:13" />
  </div>
);
