"""Flask application for the Sudoku game."""

from flask import Flask, jsonify, render_template, request

import sudoku

app = Flask(__name__)


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/puzzle")
def puzzle():
    difficulty = request.args.get("difficulty", "easy")
    clues = sudoku.DIFFICULTIES.get(difficulty, sudoku.DIFFICULTIES["easy"])
    solution = sudoku.generate_solution()
    return jsonify(
        {
            "puzzle": sudoku.make_puzzle(solution, clues),
            "solution": solution,
        }
    )


@app.get("/healthz")
def healthz():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)
