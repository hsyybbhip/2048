import { Tile, Direction } from "../types";
import { v4 as uuidv4 } from "uuid";

const GRID_SIZE = 4;

export const createEmptyGrid = (): Tile[] => [];

export const addRandomTile = (tiles: Tile[]): Tile[] => {
    if (tiles.length >= GRID_SIZE * GRID_SIZE) return tiles;

    const emptyCells: [number, number][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (!tiles.some((t) => t.position[0] === r && t.position[1] === c)) {
                emptyCells.push([r, c]);
            }
        }
    }

    if (emptyCells.length === 0) return tiles;

    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const value = Math.random() < 0.9 ? 2 : 4; // 90% chance of 2, 10% chance of 4

    const newTile: Tile = {
        id: uuidv4(),
        value,
        position: randomCell,
    };

    return [...tiles, newTile];
};

export const initializeGame = (): Tile[] => {
    let initialBoard = createEmptyGrid();
    initialBoard = addRandomTile(initialBoard);
    initialBoard = addRandomTile(initialBoard);
    return initialBoard;
};

export const moveTiles = (tiles: Tile[], direction: Direction): { newTiles: Tile[]; scoreIncrement: number; moved: boolean } => {
    let scoreIncrement = 0;
    let moved = false;

    const newTiles = [...tiles];
    const mergedIds = new Set<string>();

    const traverseRows = direction === "UP" ? [0, 1, 2, 3] : [3, 2, 1, 0];
    const traverseCols = direction === "LEFT" ? [0, 1, 2, 3] : [3, 2, 1, 0];

    const getCell = (r: number, c: number) => newTiles.find((t) => t.position[0] === r && t.position[1] === c);

    const slideAndMerge = (r: number, c: number, dr: number, dc: number) => {
        const tile = getCell(r, c);
        if (!tile) return;

        let nr = r;
        let nc = c;

        // Slide as far as possible
        while (nr + dr >= 0 && nr + dr < GRID_SIZE && nc + dc >= 0 && nc + dc < GRID_SIZE) {
            const nextTile = getCell(nr + dr, nc + dc);

            // If next cell is empty, we can move there
            if (!nextTile) {
                nr += dr;
                nc += dc;
                moved = true;
            }
            // If next cell has same value and neither has merged this turn
            else if (nextTile.value === tile.value && !mergedIds.has(nextTile.id) && !mergedIds.has(tile.id)) {
                nr += dr;
                nc += dc;

                // Mark the next tile as merged, double its value
                nextTile.value *= 2;
                scoreIncrement += nextTile.value;
                mergedIds.add(nextTile.id);

                // Remove the sliding tile, and trigger move flag
                const index = newTiles.indexOf(tile);
                newTiles.splice(index, 1);
                moved = true;
                return; // This tile has been consumed
            }
            // Diff value or already merged, stop sliding
            else {
                break;
            }
        }

        if (nr !== r || nc !== c) {
            tile.position = [nr, nc];
        }
    };

    if (direction === "UP" || direction === "DOWN") {
        const dr = direction === "UP" ? -1 : 1;
        for (const c of traverseCols) {
            for (const r of traverseRows) {
                slideAndMerge(r, c, dr, 0);
            }
        }
    } else {
        const dc = direction === "LEFT" ? -1 : 1;
        for (const r of traverseRows) {
            for (const c of traverseCols) {
                slideAndMerge(r, c, 0, dc);
            }
        }
    }

    return { newTiles, scoreIncrement, moved };
};

export const isGameOver = (tiles: Tile[]): boolean => {
    if (tiles.length < GRID_SIZE * GRID_SIZE) return false;

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const current = tiles.find(t => t.position[0] === r && t.position[1] === c);
            if (!current) return false; // Technically won't happen array length checked

            const neighbors = [
                [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]
            ];

            for (const [nr, nc] of neighbors) {
                if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
                    const neighbor = tiles.find(t => t.position[0] === nr && t.position[1] === nc);
                    if (neighbor && neighbor.value === current.value) return false;
                }
            }
        }
    }
    return true;
};
