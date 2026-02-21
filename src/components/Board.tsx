import { Tile as TileType } from "../types";
import { Tile } from "./Tile";

type Props = {
    tiles: TileType[];
};

export const Board = ({ tiles }: Props) => {
    // Create 16 empty cells for the background grid
    const backgroundCells = Array.from({ length: 16 }, (_, i) => i);

    return (
        <div className="board-container">
            <div className="grid-background">
                {backgroundCells.map((i) => (
                    <div key={i} className="grid-cell"></div>
                ))}
            </div>
            <div className="tiles-container">
                {tiles.map((tile) => (
                    <Tile key={tile.id} tile={tile} />
                ))}
            </div>
        </div>
    );
};
