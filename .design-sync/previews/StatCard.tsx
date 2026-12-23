import React from "react";
import { StatCard } from "gliffo-design-system";

export const Single = () => (
  <div style={{ width: 110 }}>
    <StatCard value="88%" label="Vitórias" />
  </div>
);

export const Row = () => (
  <div style={{ display: "flex", gap: 8 }}>
    <div style={{ width: 100 }}><StatCard value="42" label="Jogos" /></div>
    <div style={{ width: 100 }}><StatCard value="7" label="Sequência" /></div>
    <div style={{ width: 100 }}><StatCard value="12" label="Máx." /></div>
  </div>
);
