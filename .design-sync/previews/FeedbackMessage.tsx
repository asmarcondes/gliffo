import React from "react";
import { FeedbackMessage } from "gliffo-design-system";

export const Found = () => (
  <FeedbackMessage tone="found">3 letras encontradas na posição certa!</FeedbackMessage>
);
export const Error = () => (
  <FeedbackMessage tone="err">Palavra não encontrada no dicionário.</FeedbackMessage>
);
export const Key = () => (
  <FeedbackMessage tone="key">🔑 Letra revelada com a chave decodificadora.</FeedbackMessage>
);
export const Warn = () => (
  <FeedbackMessage tone="warn">Modo difícil: reutilize as letras já descobertas.</FeedbackMessage>
);
export const Neutral = () => (
  <FeedbackMessage>Digite uma palavra de 5 letras para decodificar.</FeedbackMessage>
);
