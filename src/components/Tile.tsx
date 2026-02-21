import { Tile as TileType } from "../types";

type Props = {
    tile: TileType;
};

export const Tile = ({ tile }: Props) => {
    const isSuper = tile.value > 2048;
    const bgColor = isSuper ? `var(--color-super)` : `var(--color-${tile.value})`;
    const textColor = tile.value <= 4 ? "var(--bg-color)" : "white";

    // Dynamic font size based on number length
    let fontSize = "2.5rem";
    if (tile.value >= 10000) fontSize = "1.2rem";
    else if (tile.value >= 1000) fontSize = "1.5rem";
    else if (tile.value >= 100) fontSize = "2rem";

    return (
        <div
            className="tile-wrapper"
            style={{
                transform: `translate(calc(${tile.position[1]} * (var(--cell-size) + var(--cell-gap))), calc(${tile.position[0]} * (var(--cell-size) + var(--cell-gap))))`,
            }}
        >
            <div
                className="tile-inner"
                key={tile.value} // Changing key on value change triggers the mergePop animation
                style={{
                    backgroundColor: bgColor,
                    color: textColor,
                    fontSize,
                    boxShadow: tile.value >= 256 ? `0 0 20px ${bgColor}80` : "none" // glows for big numbers
                }}
            >
                {tile.value}
            </div>
        </div>
    );
};
