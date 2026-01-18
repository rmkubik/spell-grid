import { Dimensions } from "./Dimensions";

export class GridLocation {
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
export type GridLocationHash = string & { readonly [gridLocationHash]: true };
