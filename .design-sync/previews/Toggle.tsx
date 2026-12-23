import React from "react";
import { Toggle } from "gliffo-design-system";

export const On = () => <Toggle checked onChange={() => {}} aria-label="Ativado" />;
export const Off = () => <Toggle checked={false} onChange={() => {}} aria-label="Desativado" />;
export const Pair = () => (
  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
    <Toggle checked onChange={() => {}} aria-label="Tema escuro" />
    <Toggle checked={false} onChange={() => {}} aria-label="Modo difícil" />
  </div>
);
