import React from "react";
import { AuthCTA } from "gliffo-design-system";

export const Default = () => (
  <div style={{ width: 360 }}>
    <AuthCTA
      title="Salvar seu progresso na nuvem?"
      note="Ao jogar em outro aparelho, seus resultados não serão perdidos."
      onAction={() => {}}
      onDismiss={() => {}}
    />
  </div>
);

export const NoDismiss = () => (
  <div style={{ width: 360 }}>
    <AuthCTA title="Entre para competir no Ranking Global" action="Criar Conta Gratuita" onAction={() => {}} />
  </div>
);
