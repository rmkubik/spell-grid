import { FaceDownInstruction } from "./instructions/FaceDownInstruction";
import { FaceLeftInstruction } from "./instructions/FaceLeftInstruction";
import { FaceRightInstruction } from "./instructions/FaceRightInstruction";
import { FaceUpInstruction } from "./instructions/FaceUpInstruction";
import { ManaInstruction } from "./instructions/ManaInstruction";

export const instructions = [
  new FaceUpInstruction(),
  new FaceDownInstruction(),
  new FaceLeftInstruction(),
  new FaceRightInstruction(),
  new ManaInstruction(),
] as const;

export const instructionsMap = Object.fromEntries(
  instructions.map((instruction) => [instruction.type, instruction])
) as {
  [I in (typeof instructions)[number] as I["type"]]: I;
};

export type InstructionType = keyof typeof instructionsMap;
