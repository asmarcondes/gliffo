import React from "react";
import { StatGrid } from "gliffo-design-system";

export const ThreeUp = () => (
  <div style={{ width: 340 }}>
    <StatGrid stats={[{ value: "42", label: "Jogos" }, { value: "88%", label: "Vitórias" }, { value: "7", label: "Sequência" }]} />
  </div>
);

export const WinSummary = () => (
  <div style={{ width: 340 }}>
    <StatGrid stats={[{ value: "4/6", label: "Tentativas" }, { value: "88%", label: "Vitórias" }, { value: "12", label: "Maior seq." }]} />
  </div>
);
