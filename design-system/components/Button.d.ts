/**
 * Gliffo button.
 *
 * Variants map 1:1 to the game's CSS:
 *  - "primary"  → .dbtn / .kuse-btn  (full-width amber, dark text)
 *  - "share"    → .sbtn              (full-width green)
 *  - "outline"  → .passport-share-btn (amber outline, transparent)
 *  - "auth"     → .auth-btn          (amber, used inside the auth CTA)
 *
 * For header icon buttons use <IconButton>.
 */
export function Button({ variant, type, disabled, children, className, ...rest }: {
    [x: string]: any;
    variant?: string;
    type?: string;
    disabled?: boolean;
    children: any;
    className?: string;
}): JSX.Element;
export default Button;
