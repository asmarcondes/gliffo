import React from "react";
import { ModalClose, ModalTitle } from "gliffo-design-system";

// The round close button that sits in a modal's top-right corner.
export const Default = () => (
  <div style={{ position: "relative", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "20px 22px", minWidth: 300, minHeight: 90 }}>
    <ModalClose onClose={() => {}} />
    <ModalTitle>Estatísticas</ModalTitle>
  </div>
);
