def valleyBells(heights):
    return sum(a > b < c for a, b, c in zip(heights, heights[1:], heights[2:]))


def sandSeals(marks, budget):
    return min(len(marks), budget)


def starGlow(events, d):
    return max((event[3] for event in events), default=0)


def auroraGates(pulses, k):
    return 2 * sum(x == -y for x, y in zip(pulses, pulses[1:]))


def mistPhases(links, n):
    return len(links) if len(links) >= n - 1 else 0


def tideMotifs(notes, k):
    return len(notes)
