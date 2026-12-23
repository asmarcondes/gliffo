import React from "react";
import { PassportCard } from "gliffo-design-system";

const stats = [
  { value: "42", label: "Jogos" },
  { value: "37", label: "Vitórias" },
  { value: "7", label: "Seq." },
  { value: "12", label: "Máx." },
];

export const Default = () => (
  <div style={{ width: 360 }}>
    <PassportCard stats={stats} />
  </div>
);

export const WithFooter = () => (
  <div style={{ width: 360 }}>
    <PassportCard stats={stats}>
      <div style={{ fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text3)", textAlign: "center" }}>
        Distribuição de tentativas
      </div>
    </PassportCard>
  </div>
);
