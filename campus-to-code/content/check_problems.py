"""Runs each problem's Python reference solution against its samples and hidden tests.

Usage: python3 content/check_problems.py [problems/file.json ...]   (no args = all files)
Output is compared the same way the in-browser judge does: trailing spaces per line and
trailing blank lines are ignored.
"""
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).parent / "problems"


def norm(text: str) -> str:
    return "\n".join(line.rstrip() for line in text.replace("\r\n", "\n").split("\n")).rstrip("\n")


def run(code: str, stdin: str) -> tuple[str, str]:
    p = subprocess.run([sys.executable, "-I", "-c", code], input=stdin, capture_output=True, text=True, timeout=10)
    return p.stdout, p.stderr


def main() -> int:
    files = [pathlib.Path(f) for f in sys.argv[1:]] or sorted(ROOT.glob("*.json"))
    failures, count = [], 0
    for f in files:
        data = json.loads(f.read_text(encoding="utf-8"))
        for p in data["problems"]:
            count += 1
            code = p["solution"]["python"]
            for kind in ("samples", "tests"):
                for i, case in enumerate(p.get(kind, [])):
                    try:
                        out, errtext = run(code, case["input"])
                    except subprocess.TimeoutExpired:
                        failures.append(f"{f.name}#{p['id']} {kind}[{i}]: timeout")
                        continue
                    if norm(out) != norm(case["output"]):
                        failures.append(f"{f.name}#{p['id']} {kind}[{i}]: expected {case['output']!r} got {out!r} {errtext[-200:]}")
    if failures:
        print("\n".join(failures[:60]))
        print(f"{len(failures)} failing cases")
        return 1
    print(f"All reference solutions pass: {count} problems.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
