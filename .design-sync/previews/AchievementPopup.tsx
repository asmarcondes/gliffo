import React from "react";
import { AchievementPopup } from "gliffo-design-system";

export const Default = () => (
  <AchievementPopup name="Primeiro Glifo" desc="Você decodificou seu primeiro glifo!" />
);
export const Streak = () => (
  <AchievementPopup icon="🔥" name="Em Chamas" desc="7 dias seguidos decodificando." />
);
export const Perfect = () => (
  <AchievementPopup icon="🎯" name="Decodificador Perfeito" desc="Acertou de primeira, sem chaves." />
);
