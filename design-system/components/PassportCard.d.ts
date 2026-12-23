/**
 * The stats "passport" (.passport-card): gradient card with a 4-up stat grid,
 * a serif title/subtitle header, a faint corner glyph, and an optional footer
 * area below the divider (distribution chart, rank banner, etc.).
 *
 * <PassportCard subtitle="glif.foo" glyph={<svg.../>} stats={[{value,label},…]}>
 *   …distribution…
 * </PassportCard>
 */
export function PassportCard({ subtitle, glyph, stats, children, className, ...rest }: {
    [x: string]: any;
    subtitle?: string;
    glyph: any;
    stats?: any[];
    children: any;
    className?: string;
}): JSX.Element;
export default PassportCard;
