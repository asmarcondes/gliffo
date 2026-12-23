/**
 * Bottom-sheet-on-mobile, centered-on-desktop modal (.moverlay / .modal).
 *
 * <Modal open title="Configurações" onClose={...}>
 *   …body…
 * </Modal>
 *
 * Sub-parts also exported for custom layouts:
 *   <ModalTitle>, <ModalSub>, <ModalDivider>, <ModalClose>
 */
export function Modal({ open, title, sub, onClose, children, className, ...rest }: {
    [x: string]: any;
    open?: boolean;
    title: any;
    sub: any;
    onClose: any;
    children: any;
    className?: string;
}): JSX.Element;
export function ModalTitle({ children }: {
    children: any;
}): JSX.Element;
export function ModalSub({ children }: {
    children: any;
}): JSX.Element;
export function ModalDivider(): JSX.Element;
export function ModalClose({ onClose }: {
    onClose: any;
}): JSX.Element;
export default Modal;
