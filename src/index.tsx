import { createRoot } from "react-dom/client";
import React, { ReactNode, useState } from "react";
import { CELL_SIZE } from "./grid/constants";
import { Grid } from "./grid/Grid";
import { GridLocation, GridLocationHash } from "./grid/GridLocation";
import { advanceIndexInDirection } from "./grid/advanceIndexInDirection";
import { useProgram, withProgramContext } from "./program/ProgramContext";
import { observer } from "mobx-react-lite";
import {
  instructions,
  instructionsMap,
  InstructionType,
} from "./program/instructionData";
import { Palette } from "./palette/Palette";
import { Workspace } from "./workspace/Workspace";

const App = observer(() => {
  const [gridDimensions, setGridDimensions] = useState({
    width: 10,
    height: 10,
  });
  const [selectedPaletteInstruction, setSelectedPaletteInstruction] =
    useState<InstructionType>(instructions[0].type);

  const [isCasting, setIsCasting] = useState(false);
  const program = useProgram();

  function step() {
    const location = GridLocation.fromGridIndex(
      program.cursorIndex,
      gridDimensions
    );
    const instruction = program.instructions.get(location.toHash());

    instruction?.act(program);

    // advance in cursor direction
    const newIndex = advanceIndexInDirection(
      program.cursorIndex,
      program.cursorDirection,
      gridDimensions
    );
    program.cursorIndex = newIndex;
  }

  return (
    <main style={{ display: "flex", gap: CELL_SIZE }}>
      <Palette />
      <Workspace />
      <div>
        <h2>Evaluation</h2>
        <div>Mana: {program.mana}</div>
        <div>Flux: {program.flux}</div>
      </div>
    </main>
  );
});
const AppWithProgram = withProgramContext(App);
const container = document.getElementById("root");
if (!container) {
  throw new Error("Root container missing in index.html");
}
const root = createRoot(container);
root.render(<AppWithProgram />);
