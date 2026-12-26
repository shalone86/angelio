import json, re, sys, difflib
O = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); T = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if n < 20: return O[n]
    if n < 100: return T[n // 10] + (" " + O[n % 10] if n % 10 else "")
    if n < 1000: return O[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")
    return W(n // 1000) + " thousand" + (" " + W(n % 1000) if n % 1000 else "")
def words(t):
    t = t.lower().replace(",", "") if not re.search(r"\d, \d", t) else re.sub(r"(\d),(\d{3})", r"\1\2", t.lower())
    t = re.sub(r"(\d+)00s\b", lambda m: W(int(m[1])) + " hundredths", t)
    def money(m): d, c = int(m[1]), int(m[2] or 0); return f"{W(d)} dollar{'' if d == 1 else 's'}" + (f" and {W(c)} cent{'' if c == 1 else 's'}" if c else "")
    t = re.sub(r"\$(\d+)(?:\.(\d\d))?", money, t)
    t = re.sub(r"(\d+)\.(\d+)", lambda m: W(int(m[1])) + " point " + " ".join(O[int(x)] for x in m[2]), t)
    t = re.sub(r"\d+", lambda m: W(int(m[0])), t).replace("+", " plus ").replace("=", " equals ").replace("-", " ")
    return re.sub(r"[^a-z ]", " ", t).split()
for h in sys.argv[2:]:
    n = 0
    for r in json.load(open(f"{sys.argv[1]}/check-{h}.json")):
        a, b = words(r[2]), words(r[3])
        if "".join(a) != "".join(b) and difflib.SequenceMatcher(None, " ".join(a), " ".join(b), autojunk=False).ratio() < .985: n += 1; print(h, r[1], "|", r[2], "|", r[3], "|", r[4])
    print("==", h, n)
