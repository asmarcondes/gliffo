/**
 * The pill toggle switch (.cfg-switch). Controlled.
 *
 * <Toggle checked={dark} onChange={setDark} aria-label="Tema escuro" />
 */
export function Toggle({ checked, onChange, className, ...rest }: {
    [x: string]: any;
    checked?: boolean;
    onChange: any;
    className?: string;
}): JSX.Element;
export default Toggle;
