/**
 * A single stat tile (.stat-card): big serif value + small uppercase label.
 */
export function StatCard({ value, label, className, ...rest }: {
    [x: string]: any;
    value: any;
    label: any;
    className?: string;
}): JSX.Element;
/**
 * 3-column stat grid (.stats-grid). Pass `stats` as [{value,label}, …]
 * or supply <StatCard> children directly.
 */
export function StatGrid({ stats, children, className, ...rest }: {
    [x: string]: any;
    stats: any;
    children: any;
    className?: string;
}): JSX.Element;
export default StatGrid;
