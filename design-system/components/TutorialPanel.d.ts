/**
 * Chat-style tutorial panel shell (.tut-panel + .tut-chat-header/.tut-chat-feed).
 * The mascot "Gliffo" speaks in cards. `messages` is an array of nodes rendered
 * as feed cards; `footer` (optional) holds choices / fake input.
 *
 * <TutorialPanel agentName="Gliffo" onClose={...}
 *   messages={["Olá! Eu sou o Gliffo.", "Vou te ensinar a decodificar."]} />
 */
export function TutorialPanel({ agentName, avatar, messages, footer, onClose, className, ...rest }: {
    [x: string]: any;
    agentName?: string;
    avatar?: string;
    messages?: any[];
    footer: any;
    onClose: any;
    className?: string;
}): JSX.Element;
export default TutorialPanel;
