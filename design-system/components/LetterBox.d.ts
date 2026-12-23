/**
 * A single guess slot (.lbox).
 *  - active:  amber pulsing cursor (the slot being typed)
 *  - decoded: transparent border (revealed glyph state)
 *  - kused:   shows the 🔑 marker (revealed via a decoder key)
 *
 * Children are usually a letter or a glyph <svg>.
 */
export function LetterBox({ active, decoded, kused, children, className, ...rest }: {
    [x: string]: any;
    active?: boolean;
    decoded?: boolean;
    kused?: boolean;
    children: any;
    className?: string;
}): JSX.Element;
/** Row wrapper for letter boxes (.lboxes). */
export function LetterBoxes({ children, className, ...rest }: {
    [x: string]: any;
    children: any;
    className?: string;
}): JSX.Element;
export default LetterBox;
