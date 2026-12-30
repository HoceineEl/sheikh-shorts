"""passages.py <id> [pause]: the talk as blocks between pauses, with times, to choose where a film starts and ends."""
import json, sys
W = json.load(open(f'source/{sys.argv[1]}.json'))['words']; gap = float(sys.argv[2]) if len(sys.argv) > 2 else .6; B = []
for w, a, b, q in W:
    if not B or a - B[-1][1] >= gap: B.append([a, b, [], a - B[-1][1] if B else 0])
    B[-1][1] = b; B[-1][2].append(w + ('?' if q < .55 else ''))
for a, b, t, g in B: print(f'{a:7.2f}-{b:7.2f}  {b - a:4.1f}s  pause {g:3.1f}  {" ".join(t)}')
