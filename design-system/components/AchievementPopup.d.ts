/**
 * Achievement toast (.ach-popup). Icon + uppercase label + serif name + desc.
 *
 * <AchievementPopup icon="🏅" name="Primeiro Glifo" desc="Você decodificou seu primeiro glifo!" />
 */
export function AchievementPopup({ icon, label, name, desc, className, ...rest }: {
    [x: string]: any;
    icon?: string;
    label?: string;
    name: any;
    desc: any;
    className?: string;
}): JSX.Element;
export default AchievementPopup;
