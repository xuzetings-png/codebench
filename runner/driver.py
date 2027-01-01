import json
import sys
from time import perf_counter_ns

scope = {"__name__": "solution"}
with open("answer.py", "rb") as source:
    exec(compile(source.read(), "answer.py", "exec"), scope)
solve = scope[sys.argv[1]]
for line in sys.stdin.buffer:
    args = json.loads(line)
    try:
        start = perf_counter_ns()
        answer = solve(*args)
        elapsed = perf_counter_ns() - start
        if type(answer) is not int:
            raise TypeError("必须返回 int")
        print(answer, elapsed, flush=True)
    except Exception as exc:
        print("error", type(exc).__name__, flush=True)
