"""Sudoku generation and validation. Pure Python, no web framework."""

import random

SIZE = 9
BOX = 3
EMPTY = 0

# Number of filled cells kept in the puzzle, per difficulty.
DIFFICULTIES = {"easy": 40, "medium": 32, "hard": 26}


def _candidates(grid, row, col):
    """Values that can legally be placed at (row, col)."""
    used = set(grid[row])
    used.update(grid[r][col] for r in range(SIZE))
    top, left = (row // BOX) * BOX, (col // BOX) * BOX
    used.update(
        grid[r][c]
        for r in range(top, top + BOX)
        for c in range(left, left + BOX)
    )
    return [value for value in range(1, SIZE + 1) if value not in used]


def _fill(grid):
    """Fill the grid in place with a random valid solution (backtracking)."""
    for row in range(SIZE):
        for col in range(SIZE):
            if grid[row][col] != EMPTY:
                continue
            candidates = _candidates(grid, row, col)
            random.shuffle(candidates)
            for value in candidates:
                grid[row][col] = value
                if _fill(grid):
                    return True
                grid[row][col] = EMPTY
            return False
    return True


def generate_solution():
    """Return a complete, valid 9x9 solution."""
    grid = [[EMPTY] * SIZE for _ in range(SIZE)]
    _fill(grid)
    return grid


def make_puzzle(solution, clues):
    """Remove cells from a solution until `clues` cells remain."""
    puzzle = [row[:] for row in solution]
    cells = [(row, col) for row in range(SIZE) for col in range(SIZE)]
    random.shuffle(cells)
    for row, col in cells[: SIZE * SIZE - clues]:
        puzzle[row][col] = EMPTY
    return puzzle


def find_conflicts(grid):
    """Return the set of (row, col) positions that break Sudoku rules."""
    conflicts = set()

    def check(group):
        seen = {}
        for row, col in group:
            value = grid[row][col]
            if value == EMPTY:
                continue
            if value in seen:
                conflicts.add((row, col))
                conflicts.add(seen[value])
            else:
                seen[value] = (row, col)

    for index in range(SIZE):
        check([(index, col) for col in range(SIZE)])  # row
        check([(row, index) for row in range(SIZE)])  # column
        top, left = (index // BOX) * BOX, (index % BOX) * BOX
        check(
            [
                (top + row, left + col)
                for row in range(BOX)
                for col in range(BOX)
            ]
        )  # 3x3 box

    return conflicts


def is_valid(grid):
    """True when the grid contains no rule violations (empty cells allowed)."""
    return not find_conflicts(grid)
