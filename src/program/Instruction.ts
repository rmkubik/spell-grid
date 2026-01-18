import { ProgramModel } from "./ProgramContext";

export abstract class Instruction<T extends string = string> {
  abstract readonly type: T;

  abstract act(context: ProgramModel): void;
}
