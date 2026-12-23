import React from "react";
import { TutorialPanel } from "gliffo-design-system";

export const Default = () => (
  <div style={{ width: 360 }}>
    <TutorialPanel
      onClose={() => {}}
      messages={[
        "Olá! Eu sou o Gliffo. 👋",
        "As letras se empilham formando um glifo geométrico — estude as formas sobrepostas e decodifique a palavra escondida.",
        "Cada tentativa te diz quantas letras estão certas e quantas foram encontradas. Boa sorte!",
      ]}
    />
  </div>
);
