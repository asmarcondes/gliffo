import React from "react";
import { LetterBoxes, LetterBox } from "gliffo-design-system";

// The current-guess row: a word in progress, one slot active, one revealed.
export const GuessRow = () => (
  <LetterBoxes>
    <LetterBox>G</LetterBox>
    <LetterBox>L</LetterBox>
    <LetterBox active>I</LetterBox>
    <LetterBox kused>F</LetterBox>
    <LetterBox>O</LetterBox>
  </LetterBoxes>
);

export const EmptyRow = () => (
  <LetterBoxes>
    <LetterBox active></LetterBox>
    <LetterBox></LetterBox>
    <LetterBox></LetterBox>
    <LetterBox></LetterBox>
    <LetterBox></LetterBox>
  </LetterBoxes>
);
