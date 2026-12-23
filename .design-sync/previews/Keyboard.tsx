import React from "react";
import { Keyboard } from "gliffo-design-system";

export const Default = () => (
  <div style={{ width: 360 }}>
    <Keyboard onKey={() => {}} enterKey="ENTER" backspaceKey="⌫" />
  </div>
);

export const WithStates = () => (
  <div style={{ width: 360 }}>
    <Keyboard
      onKey={() => {}}
      enterKey="ENTER"
      backspaceKey="⌫"
      keyStates={{ A: "correct-key", O: "correct-key", E: "found-key", I: "found-key", Q: "elim", W: "elim", Z: "dimmed", X: "dimmed" }}
    />
  </div>
);
