import React, {
  ComponentType,
  createContext,
  JSXElementConstructor,
  PropsWithChildren,
  ReactElement,
  ReactNode,
  useContext,
} from "react";
import { makeAutoObservable } from "mobx";
import { Direction } from "src/grid/Direction";
import { Instruction } from "./Instruction";
import { GridLocation, GridLocationHash } from "src/grid/GridLocation";
import { advanceIndexInDirection } from "src/grid/advanceIndexInDirection";
import { instructions, InstructionType } from "./instructionData";

export class ProgramModel {
  public gridDimensions = {
    width: 10,
    height: 10,
  };
  public mana: number = 0;
  public flux: number = 0;
  public cursorIndex: number = 0;
  public cursorDirection: Direction = "right";
  public instructions: Map<GridLocationHash, Instruction> = new Map();
  public selectedPaletteInstruction: InstructionType = instructions[0].type;

  constructor() {
    makeAutoObservable(this);
  }

  step() {
    const location = GridLocation.fromGridIndex(
      this.cursorIndex,
      this.gridDimensions
    );
    const instruction = this.instructions.get(location.toHash());

    instruction?.act(this);

    const newIndex = advanceIndexInDirection(
      this.cursorIndex,
      this.cursorDirection,
      this.gridDimensions
    );
    this.cursorIndex = newIndex;
  }
}

export const program = new ProgramModel();
export const ProgramContext = createContext(program);

export const ProgramContextProvider = ({ children }: PropsWithChildren) => {
  return (
    <ProgramContext.Provider value={program}>
      {children}
    </ProgramContext.Provider>
  );
};

export const useProgram = () => {
  const program = useContext(ProgramContext);
  return program;
};

export function withProgramContext<P extends object>(
  WrappedComponent: ComponentType<P>
) {
  return function (props: P) {
    return (
      <ProgramContextProvider>
        <WrappedComponent {...props} />
      </ProgramContextProvider>
    );
  };
}
