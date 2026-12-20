# Read Together names, levels 1 to 6

23 stories changed (L1 3, L2 6, L3 6, L4 3, L5 2, L6 3). Levels 7 to 9, Mom/Dad/Gran/Grandpa/Jesus/Mary/Joseph, Saint Paul untouched.
The five quiz stories (l2-chicks, l2-splash, l3-lake, l4-rainy, l4-seed) keep their names, so their questions still attach (hash unchanged).
Every new name passes the real validator with no heart words or overrides added (`name-check.mjs`). Details per story: `names.json`.

| Level | Old → new (stories) | Kept as is |
|---|---|---|
| 1 | Ted→Dom, Ben→Jin, Tim→Gus | Pam, Meg, Max, Ben (Mass with Dad), Sam |
| 2 | Chad→Seth / Josh / Chen, Beth→Tess / Fran / Trish / Shan, Max→Greg | Chad ×3 (chicks, chips, lunch), Beth ×3, Ben & Jen, Chip |
| 3 | Mike→Jake / Jude / Luke / Pete, Jane→Kate / Rose / Hope / Kate, Jake→Gabe | Mike ×3, Jane ×3, Jake ×2 |
| 4 | Joan→Faith, Dean→Jay / Lee / Ray | Joan ×2, Dean ×2 (rainy, seed) |
| 5 | Mark→Carl / Vince, Gail→Grace | Mark (mouse, knee→Carl), Gail ×2, Jon, Joy, Troy |
| 6 | Ben→Marco, Lily→Monica, Tim→Tasha (he/his→she/her) | Peter, Mary |

Kept on purpose: Chip (frog, ch), Rex and Pam's Pig (rhyme/alliteration), Chad/Mike/Dean in quiz stories, Jake in "Jake's Kite".

## Tested and rejected
- **Would be read wrong by sounding out:** Jose ("joes"), Mai ("may"), Luz ("luz"), Cruz ("cruhz"), Jorge ("jorj"), Kwame ("kwaym"), Trang, Imani (ih-MA-ni), Kenji / Yoshi / Kofi / Ali (a final "i" reads "ih", not "ee"), Mina (mee or my?).
- **Not decodable at the level (or any level here):** Mia, Nia, Zoe, Leo, Maria, Sofia, Diego, Juan, Mario, Lucia, Luis, Mei, Bao, Wei, Chloe, Xavier, Elias, Isaac, Deon, Joe (Level 1–6).
- **Only decodable later:** Jean, Faith, Ray, Lee, Jay (L4); Carl, Vince, Clark, Roy (L5); Marco, Monica, Carlos, Felix, Simon, Tasha, Jamal, Neema (L6).

Why scarce at the low levels: Hispanic and Asian names mostly end in a vowel (-a, -o, -ia) or use letters we haven't taught yet, so they only sound out from Level 6. Levels 1 to 2 have short Asian names (Kim, Lin, Jin, Min, Chen, Shan); Hispanic names show at Level 6 (Marco, Carlos, Ana…). Saints' names at each level: Dom, Seth, Greg, Luke, Jude, Pete, Rose, Faith, Vince, Marco, Monica.
