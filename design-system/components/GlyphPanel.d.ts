/**
 * A glyph tile (.gpanel) with its floating pill tag (.gpanel-tag).
 * The glyph itself is whatever you put in `children` — typically stacked
 * <svg> layers, the game's signature visual. Use `daily` for the amber tag.
 *
 * <GlyphPanel tag="Glifo do Dia" daily>{svgLayers}</GlyphPanel>
 */
export function GlyphPanel({ tag, daily, children, className, ...rest }: {
    [x: string]: any;
    tag: any;
    daily?: boolean;
    children: any;
    className?: string;
}): JSX.Element;
export default GlyphPanel;
