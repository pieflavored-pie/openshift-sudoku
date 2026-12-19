import sudoku


def test_generated_solution_is_complete_and_valid():
    grid = sudoku.generate_solution()
    assert all(value != sudoku.EMPTY for row in grid for value in row)
    assert sudoku.is_valid(grid)


def test_puzzle_has_requested_number_of_clues():
    solution = sudoku.generate_solution()
    for clues in sudoku.DIFFICULTIES.values():
        puzzle = sudoku.make_puzzle(solution, clues)
        assert sum(1 for row in puzzle for value in row if value) == clues
        assert all(
            puzzle[row][col] in (sudoku.EMPTY, solution[row][col])
            for row in range(sudoku.SIZE)
            for col in range(sudoku.SIZE)
        )


def test_conflicts_detected_in_row_column_and_box():
    grid = [[sudoku.EMPTY] * sudoku.SIZE for _ in range(sudoku.SIZE)]
    grid[0][0] = 5
    grid[0][8] = 5  # same row
    grid[8][0] = 5  # same column
    grid[1][1] = 5  # same 3x3 box
    conflicts = sudoku.find_conflicts(grid)
    assert (0, 0) in conflicts
    assert (0, 8) in conflicts
    assert (8, 0) in conflicts
    assert (1, 1) in conflicts


def test_empty_grid_has_no_conflicts():
    grid = [[sudoku.EMPTY] * sudoku.SIZE for _ in range(sudoku.SIZE)]
    assert sudoku.find_conflicts(grid) == set()
    assert sudoku.is_valid(grid)
