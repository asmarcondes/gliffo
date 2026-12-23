/**
 * Virtual keyboard (.keyboard). `keyStates` maps an uppercase letter to one of:
 *  "elim" | "dimmed" | "found-key" | "correct-key"  (matches the game's classes).
 * `onKey(letter)` fires on press. Pass `enterKey`/`backspaceKey` to render the
 * wide action keys at the ends of the last row.
 */
export function Keyboard({ keyStates, onKey, enterKey, backspaceKey, className, }: {
    keyStates?: {};
    onKey: any;
    enterKey?: any;
    backspaceKey?: any;
    className?: string;
}): JSX.Element;
export default Keyboard;
