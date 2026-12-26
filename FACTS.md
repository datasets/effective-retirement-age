# Checks

`node scripts/facts.mjs` recomputes the numbers quoted on the page.

## Independent check, 2026-12-26

By a fresh AI agent (Claude) that did not build the dataset and was given only the folder, the source and the checking brief.

- **Round 1: FAIL.** Compared all 5,224 cells of the country and averages files, and the whole latest-year file, with a fresh download from the OECD: no differences except two zeros left out on purpose (Croatia, women, 1990 and 1992). Recomputed every number in the text: one wrong. Must-fix: 63.9 should be 63.8 (women, same 31 countries, 2024); the caveat about jumps left out Chile, South Korea and Cyprus; the README left out the terms' warning about data owned by others and claimed CC BY too broadly. All three fixed. Also added: the five countries where men stop earlier than in 2000, the one-year jump in the US figure, Argentina's gaps, and the OECD's own method note in place of a second-hand one.
- **Round 2, on the changed parts: PASS.** All new claims right; no label touches a line. After it, "several swings" became "two or more swings" (Turkey has two).
- **Not checked:** the OECD's terms page and the web chapter of Pensions at a Glance 2025 refuse scripts, so both rounds relied on search extracts of the terms.
