/**
 * The "save your progress" call-to-action (.auth-cta) shown in win/lose modals.
 *
 * <AuthCTA
 *   title="Salvar seu progresso na nuvem?"
 *   note="Ao jogar em outro aparelho, seus resultados não serão perdidos."
 *   action="Criar Conta Gratuita"
 *   onAction={...} onDismiss={...} />
 */
export function AuthCTA({ icon, title, note, action, dismissLabel, onAction, onDismiss, className, ...rest }: {
    [x: string]: any;
    icon?: string;
    title: any;
    note: any;
    action?: string;
    dismissLabel?: string;
    onAction: any;
    onDismiss: any;
    className?: string;
}): JSX.Element;
export default AuthCTA;
