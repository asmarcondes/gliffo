import React from "react";
import { ModalTitle, ModalSub } from "gliffo-design-system";

// Modal subtitle / supporting copy under the title.
export const Default = () => (
  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "20px 22px", minWidth: 300 }}>
    <ModalTitle>Chave Decodificadora</ModalTitle>
    <ModalSub>Toque numa posição para revelar aquela letra. Você tem uma chave por tentativa.</ModalSub>
  </div>
);
