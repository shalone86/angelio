"""How a line on screen is said by the hosts: numbers, fractions, signs and arrows as words. python3 tools/host-voices/spoken.py runs its checks."""
import re
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
PART = {2: "half", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 7: "seventh", 8: "eighth", 9: "ninth", 10: "tenth", 12: "twelfth", 15: "fifteenth", 20: "twentieth", 100: "hundredth"}
def num(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + num(n % 100) if n % 100 else "")
    return num(n // 1000) + " thousand" + (" " + num(n % 1000) if n % 1000 else "")
def parts(n, many): return ("halves" if n == 2 else PART[n] + "s") if many else PART[n]
def spoken(t):
    t = t.replace("…", ".").replace("&", " and ").replace("—", ", ").replace(" – ", ", ")
    t = re.sub(r"equals \?%\.?", "equals what percent?", t); t = re.sub(r"÷ \?\.?", "÷ what?", t)      # the blank to fill in
    t = t.replace("0.0_", "0.0, then one more number").replace("top/bottom", "top and bottom").replace("left/right", "left and right")
    t = t.replace("is it is less than, is more than, or equals", "is it less than, more than, or equal").replace("is it is more than, is less than, or equals", "is it more than, less than, or equal")
    t = t.replace("Is it is less than, is more than, or equals", "Is it less than, more than, or equal").replace("Is it is more than, is less than, or equals", "Is it more than, less than, or equal").replace("The answer is equals", "They are equal")
    t = re.sub(r"\(\s*\)", "", t)                                                       # the picture in brackets
    t = re.sub(r"\((\d+), ?(\d+)\)", r"\1, \2", t)                                    # (3, 2): an address on the grid
    t = re.sub(r"\(([^)]*)\)", r", \1,", t)
    t = re.sub(r"(\d+)/(\d+)", lambda m: f"{num(int(m[1]))} {parts(int(m[2]), m[1] != '1')}" if int(m[2]) in PART else f"{num(int(m[1]))} over {num(int(m[2]))}", t)
    t = re.sub(r"\b(\d+)(?:ths|rds|nds|sts)\b", lambda m: parts(int(m[1]), True) if int(m[1]) in PART else m[0], t)
    t = re.sub(r"(\d+)\.(\d+)", lambda m: f"{num(int(m[1]))} point {' '.join(ONES[int(c)] for c in m[2])}", t)
    t = re.sub(r"\b([A-J])(\d)\b", r"\1 \2", t)
    for a, b in (("×", "times"), ("÷", "divided by"), ("+", "plus"), ("−", "minus"), ("=", "equals"), ("<", "is less than"), (">", "is more than"), ("→", ", then "), ("↑", "")): t = t.replace(a, f" {b} ")
    t = re.sub(r"(?<=\d) - (?=\d)", " minus ", t)
    t = re.sub(r"\d+", lambda m: num(int(m[0])), t)
    t = re.sub(r"\s+", " ", re.sub(r"\s+([,.!?;:])", r"\1", t)); t = re.sub(r",(\s*[,.!?;:])", r"\1", t).strip(" ,")
    t = t[0].upper() + t[1:]
    return t if re.search(r"[.!?]$", t) else t + "."
LONE = ONES[:11]
def key(t):
    """The same words as hostKey in kit/host-voice.js."""
    t = re.sub(r"[.!?…:,\s]+$", "", re.sub(r"\s+", " ", t.lower()).strip()); return LONE[int(t)] if t.isdigit() and int(t) <= 10 else t
def lid(t):
    """lineId in kit/tts.js, of a key."""
    h = 0x811c9dc5
    for ch in t: h = ((h ^ ord(ch)) * 0x01000193) & 0xffffffff
    s = ""
    while h: s, h = "0123456789abcdefghijklmnopqrstuvwxyz"[h % 36] + s, h // 36
    return "line-" + (s or "0")
if __name__ == "__main__":
    for a, b in {"4 + 2 equals 6, and the pieces stay 5ths: six fifths.": "Four plus two equals six, and the pieces stay fifths: six fifths.", "Half of 5 is 2.5.": "Half of five is two point five.",
                 "Count by the bigger one: 5, 10, 15…": "Count by the bigger one: five, ten, fifteen.", "The Church is at C2": "The Church is at C two.", "Go to (3, 2)!": "Go to three, two!", "3/8 of 120": "Three eighths of one hundred twenty.",
                 "1 + 3 = 4 blocks!": "One plus three equals four blocks!", "one fifth equals ?%.": "One fifth equals what percent?", "one eighth means 1 ÷ ?.": "One eighth means one divided by what?", "1/2": "One half.", "You found the School ( ).": "You found the School."}.items(): assert spoken(a) == b, (a, spoken(a), b)
    print("spoken: ok")
