import { createRoot } from "react-dom/client";
import React, { ReactNode, useState } from "react";

const CELL_SIZE = 64;

function createArray<T>(length: number, creator: (index: number) => T) {
  return new Array(length).fill(0).map((_, index) => creator(index));
}

type Dimensions = {
  width: number;
  height: number;
};

function Grid<T extends ReactNode>({
  dimensions,
  renderCell,
}: {
  dimensions: Dimensions;
  renderCell: (index: number) => T;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `${CELL_SIZE}px `.repeat(dimensions.width),
      }}
    >
      {createArray(dimensions.height * dimensions.width, (index) =>
        renderCell(index)
      )}
    </div>
  );
}
class GridLocation {
  constructor(public row: number, public col: number) {}

  toHash(): GridLocationHash {
    return (this.row + "." + this.col) as GridLocationHash;
  }

  static fromGridIndex(index: number, dimensions: Dimensions): GridLocation {
    return new GridLocation(
      Math.floor(index / dimensions.height),
      Math.floor(index % dimensions.width)
    );
  }

  static fromHash(hash: GridLocationHash): GridLocation {
    const [row, col] = hash.split(".");
    return new GridLocation(parseInt(row), parseInt(col));
  }
}
declare const gridLocationHash: unique symbol;
type GridLocationHash = string & { readonly [gridLocationHash]: true };
type Direction = "up" | "down" | "left" | "right";

type Instruction =
  | "face-up"
  | "face-down"
  | "face-left"
  | "face-right"
  | "mana";

function advanceIndexInDirection(
  index: number,
  direction: Direction,
  gridDimensions: Dimensions
): number {
  switch (direction) {
    case "up":
      return Math.max(0, index - gridDimensions.width);
    case "down":
      return Math.min(
        index + gridDimensions.width,
        gridDimensions.width * gridDimensions.height
      );
    case "left":
      return Math.max(0, index - 1);
    case "right":
      return Math.min(index + 1, gridDimensions.width * gridDimensions.height);
  }
}

const App = () => {
  const [gridDimensions, setGridDimensions] = useState({
    width: 10,
    height: 10,
  });
  const [selectedPaletteInstruction, setSelectedPaletteInstruction] =
    useState<Instruction>("face-down");

  const [isCasting, setIsCasting] = useState(false);

  const [mana, setMana] = useState(0);
  const [flux, setFlux] = useState(0);

  const [cursorIndex, setCursorIndex] = useState(0);
  const [cursorDirection, setCursorDirection] = useState<Direction>("right");

  const [instructions, setInstructions] = useState<
    Map<GridLocationHash, Instruction>
  >(new Map());

  function step() {
    const location = GridLocation.fromGridIndex(cursorIndex, gridDimensions);
    const instruction = instructions.get(location.toHash());

    /**
     * TODO:
     * I hate that I need to do this sort of thing to make React happy.
     * Is there a better pattern here? Do you need to just use non-React
     * state management to make this read more sensibly?
     *
     * I want to just *set* the new cursor direction in the "face-down"
     * case. I don't want to define a new temp var up here to hold the value
     * and then do all the setting at the end.
     *
     * I guess that's just the way flux patterns work? So, there might not
     * be a better way to do this in pure React-land. I guess you use a
     * reducer instead - but that's just the exact same pattern as this,
     * with some sugar on top.
     */
    let newCursorDirection = cursorDirection;

    // evaluate instruction
    switch (instruction) {
      case "face-up":
      case "face-down":
      case "face-left":
      case "face-right":
        const [_, newDirection] = instruction.split("-");
        newCursorDirection = newDirection as Direction;
        break;
      case "mana":
        setMana((mana) => mana + 1);
        setFlux((flux) => flux + 1);
        break;
      default:
        // No or invalid instruction
        break;
    }

    // advance in cursor direction
    const newIndex = advanceIndexInDirection(
      cursorIndex,
      newCursorDirection,
      gridDimensions
    );
    setCursorIndex(newIndex);
    setCursorDirection(newCursorDirection);
  }

  return (
    <main style={{ display: "flex", gap: CELL_SIZE }}>
      <div>
        <h2>Palette</h2>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {(
            [
              "face-down",
              "face-up",
              "face-left",
              "face-right",
              "mana",
            ] as Instruction[]
          ).map((instruction) => {
            return (
              <div
                style={{
                  width: `${CELL_SIZE}px`,
                  height: `${CELL_SIZE}px`,
                  border:
                    selectedPaletteInstruction === instruction
                      ? "1px solid black"
                      : "1px solid transparent",
                  cursor: "pointer",
                }}
                onClick={() => setSelectedPaletteInstruction(instruction)}
              >
                {instruction}
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <div
          style={{ display: "flex", gap: CELL_SIZE / 2, alignItems: "center" }}
        >
          <h2>Workspace</h2>
          <button
            onClick={() => {
              setIsCasting(!isCasting);
            }}
            style={{ height: "fit-content", cursor: "pointer" }}
          >
            {isCasting ? "Abort" : "Cast"}
          </button>
          <button
            onClick={() => step()}
            style={{ height: "fit-content", cursor: "pointer" }}
          >
            Step
          </button>
        </div>
        <Grid
          dimensions={gridDimensions}
          renderCell={(index) => (
            <div
              style={{
                width: `${CELL_SIZE}px`,
                height: `${CELL_SIZE}px`,
                border:
                  cursorIndex === index
                    ? "1px solid black"
                    : "1px solid transparent",
              }}
              onClick={() => {
                const location = GridLocation.fromGridIndex(
                  index,
                  gridDimensions
                );
                setInstructions(
                  (oldInstructions) =>
                    new Map(
                      oldInstructions.set(
                        location.toHash(),
                        selectedPaletteInstruction
                      )
                    )
                );
              }}
            >
              <div>{index}</div>
              <div>
                {instructions.get(
                  GridLocation.fromGridIndex(index, gridDimensions).toHash()
                )}
              </div>
            </div>
          )}
        />
      </div>
      <div>
        <h2>Evaluation</h2>
        <div>Mana: {mana}</div>
        <div>Flux: {flux}</div>
      </div>
    </main>
  );
};

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root container missing in index.html");
}
const root = createRoot(container);
root.render(<App />);
