/**
 * Inline feedback banner (.fbmsg). `tone`:
 *  "found" (amber) | "err" (red) | "key" (purple) | "warn" (amber) | undefined (neutral).
 */
export function FeedbackMessage({ tone, children, className, ...rest }: {
    [x: string]: any;
    tone: any;
    children: any;
    className?: string;
}): JSX.Element;
export default FeedbackMessage;
