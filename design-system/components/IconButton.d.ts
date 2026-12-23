/**
 * Header icon button (.hbtn). Renders an inline SVG-friendly 36×36 button.
 *
 * Props:
 *  - accent: bool   → amber color + amber hover wash (.hbtn.accent), e.g. the key button
 *  - dot: bool      → small amber indicator dot in the corner (.key-dot.show)
 *  - title/aria-label for accessibility
 *  - children: the <svg> icon (24×24 viewBox, stroke-based)
 */
export function IconButton({ accent, dot, title, children, className, ...rest }: {
    [x: string]: any;
    accent?: boolean;
    dot?: boolean;
    title: any;
    children: any;
    className?: string;
}): JSX.Element;
export default IconButton;
