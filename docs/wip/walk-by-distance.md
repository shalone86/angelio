# Walk by distance (fix sliding walks)

Status: kit/walk.js written; Porter switched. Next step: usher, procession, garden, kitchen, candles; tests; screenshots; sw bumps; deploy.
Rule: frame = floor(distance / stepLen) % frames; stepLen = 0.9 x body size / frameCount (kit/walk.js; STRIDE_OVERRIDES per slug).
