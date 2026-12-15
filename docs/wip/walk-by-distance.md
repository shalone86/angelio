# Walk by distance (fix sliding walks)

Status: kit/walk.js + all six games (porter, usher, procession, garden, kitchen, candles) switched, tests pass. Next step: Playwright check in Porter, merge main, deploy.
Rule: frame = floor(distance / stepLen) % frames; stepLen = 0.75 x body size / frameCount (kit/walk.js; STRIDE_OVERRIDES per slug).
