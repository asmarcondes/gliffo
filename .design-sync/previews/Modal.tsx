import React from "react";
import { Modal, ModalDivider, StatGrid, Button, CountdownBlock } from "gliffo-design-system";

// The Modal renders a position:fixed overlay. In a preview card that collapses
// measured height and clips the top, so we contain it: a relative wrapper with
// a scoped style that pins the overlay to the wrapper instead of the viewport.
const Contain = ({ children }: { children: React.ReactNode }) => (
  <div style={{ position: "relative", width: 540, minHeight: 480, overflow: "hidden", borderRadius: 16 }}>
    <style>{`.ds-modal-contain .gf-moverlay{position:absolute;}`}</style>
    <div className="ds-modal-contain" style={{ position: "absolute", inset: 0 }}>
      {children}
    </div>
  </div>
);

export const WinModal = () => (
  <Contain>
    <Modal open title="🎉 Decodificado!" onClose={() => {}}>
      <StatGrid stats={[{ value: "4/6", label: "Tentativas" }, { value: "88%", label: "Vitórias" }, { value: "7", label: "Sequência" }]} />
      <ModalDivider />
      <CountdownBlock time="08:42:13" />
      <ModalDivider />
      <Button variant="share">Compartilhar resultado</Button>
    </Modal>
  </Contain>
);

export const SimpleModal = () => (
  <Contain>
    <Modal open title="Chave Decodificadora" sub="Toque numa posição para revelar aquela letra. Você tem uma chave por tentativa." onClose={() => {}}>
      <Button variant="primary">Revelar Letra</Button>
    </Modal>
  </Contain>
);
