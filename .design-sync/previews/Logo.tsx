import React from "react";
import { Logo } from "gliffo-design-system";

export const Default = () => <Logo />;
export const InHeader = () => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "12px 16px", minWidth: 280 }}>
    <Logo />
  </div>
);
