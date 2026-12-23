/**
 * Difficulty badge (.dif-badge) and the early-access pill (.early-access-badge).
 *
 * <Badge difficulty="facil|medio|dificil|muito_dificil">Fácil</Badge>
 * <Badge variant="ea">Acesso Antecipado</Badge>
 */
export function Badge({ difficulty, variant, children, className, ...rest }: {
    [x: string]: any;
    difficulty: any;
    variant: any;
    children: any;
    className?: string;
}): JSX.Element;
export default Badge;
