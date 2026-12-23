/**
 * Countdown to the next puzzle (.countdown-block). Big serif tabular timer.
 *
 * <CountdownBlock label="Próximo glifo em" time="08:42:13" />
 */
export function CountdownBlock({ label, time, className, ...rest }: {
    [x: string]: any;
    label?: string;
    time?: string;
    className?: string;
}): JSX.Element;
export default CountdownBlock;
