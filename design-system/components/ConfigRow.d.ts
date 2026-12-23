/**
 * A settings row (.cfg-row): emoji icon, label + sub-label, and a trailing
 * control — either a <Toggle> (pass `control`) or a navigation chevron
 * (pass `chevron`).
 *
 * <ConfigRow icon="🌙" label="Tema escuro" sub="Ativado"
 *            control={<Toggle checked onChange={...} />} />
 * <ConfigRow icon="🎯" label="Modo Prática" sub="Palavra aleatória" chevron onClick={...} />
 */
export function ConfigRow({ icon, label, sub, control, chevron, disabled, onClick, className, ...rest }: {
    [x: string]: any;
    icon: any;
    label: any;
    sub: any;
    control: any;
    chevron?: boolean;
    disabled?: boolean;
    onClick: any;
    className?: string;
}): JSX.Element;
/** Thin divider between config rows (.cfg-divider). */
export function ConfigDivider(): JSX.Element;
export default ConfigRow;
