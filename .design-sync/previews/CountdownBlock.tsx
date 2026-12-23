import React from "react";
import { CountdownBlock } from "gliffo-design-system";

export const Default = () => <CountdownBlock time="08:42:13" />;
export const CustomLabel = () => <CountdownBlock label="Próxima palavra em" time="23:59:01" />;
