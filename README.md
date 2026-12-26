Men in the OECD, the club of mostly rich countries, stopped work at 64.7 on average in 2024. That is about three years later than in 2000, when it was 61.8, and still earlier than in 1970, when it was 66.3. Women stopped at 63.6. The OECD's 38 members also include middle-income countries such as Mexico, Colombia and Turkey. This is the age at which people really leave the workforce, not the age at which the state pension starts.

## What stands out

- **The long fall in retirement age has reversed.** For women the OECD average went from 64.9 in 1970 to 59.7 in 2000, then back to 63.6 in 2024. For men the low was 61.8, reached in the late 1990s and early 2000s. Not everywhere: in Colombia, Costa Rica, Iceland, Japan and Mexico men stop earlier than in 2000.
- **Americans and the French have parted ways.** In 1970 men in both countries stopped at about 65.6. In 2024 American men stopped at 67.3 and French men at 61.9, a gap of about five years. The American figure rose by almost two years in 2024 alone; the year before, the gap was 4.5 years.
- **Men in Chile stop work nine years later than men in Luxembourg.** Men stop at 69.0 in Chile, the highest of the 38 OECD countries in 2024, and at 60.1 in Luxembourg, the lowest.
- **In seven OECD countries women now stop later than men.** The gap is widest in South Korea: 69.6 for women, 67.4 for men. The others are Estonia, France, Japan, Luxembourg, Spain and Switzerland, all by less than a year. In Lithuania and New Zealand the two are level. In 2000 there were four: Finland, Ireland, Luxembourg and Norway.
- **In some countries people already stop later than in 1970.** Of the 31 OECD countries with figures back to 1970, men stop later now in eight (Canada, Chile, Czechia, Estonia, Finland, Italy, South Korea and the United States) and women in twelve.

## Data

**`data/retirement-age-by-country.csv`**: one row per country and year, 51 countries, 1970 to 2024.

| Column | What it is |
|---|---|
| `country_code`, `country` | Three-letter ISO code and name |
| `year` | Year |
| `exit_age_men`, `exit_age_women` | Average age on leaving the workforce for good, in years |
| `oecd_member` | `true` for today's 38 OECD members, in every year |
| `note` | A warning where a figure moved by five years or more in one year, or was left out |

**`data/retirement-age-averages.csv`**: the OECD and European Union averages by year, with `group_code` and `group` in place of the country.

**`data/retirement-age-latest-selected.csv`**: the latest year for the five highest and five lowest OECD countries for men (more if tied), the G7 and the OECD average. It feeds the second chart.

## Caveats

- **It is an estimate, not a count of retirements.** The OECD works it out from how the share of people in the workforce falls with age, for workers aged 40 and over, using labour force surveys. It advises caution with the exact level for one country; comparisons between countries and over time are sounder. Each year's figure compares the workforce with that of five years earlier, so it describes the five years up to it. Deaths are not counted as leaving work. The OECD sets out the sums in a [two-page note](https://www.oecd.org/els/soc/Labour-Market-Exit-Age-Methodology.pdf).
- **Leaving work is not always retiring.** People who stop because of illness, unemployment or caring for others count too.
- **Do not trust the latest figures for some countries outside the OECD.** Brazil, India and South Africa drop by 6 to 15 years in 2023 alone, for men and women. So do Russia's women in 2023 (8 years) and Argentina's in 2024 (9 years). Working lives do not change that fast, so a change in the method or the data is likely, but we found no note about it from the OECD, and cannot say whether the older or the newer figures are nearer the truth. The figures are kept as published. The first year of each drop is marked in `note`; the year after a marked drop is just as doubtful.
- **Some women's figures jump about.** Costa Rica, Turkey, India and Indonesia have two or more swings of five years or more between one year and the next; Chile (1991), South Korea (1989) and Cyprus (1989) have one each. All are marked in `note`.
- **Not every country starts in 1970.** 34 of the 51 do. Germany and Austria start in 1995. China ends in 2021, Indonesia in 2022, and Saudi Arabia in 2020 for men and 2019 for women; Russia's figures for men end in 2020. Argentina has none for 2022, and its figures for men end in 2023.
- **The OECD average is a plain average of the member countries with a figure that year,** so Luxembourg counts as much as the United States. It covers 31 countries in 1970 and all 38 from 2006. For the same 31 countries throughout, the averages for 2024 are nearly the same: 64.7 for men and 63.8 for women.
- **The European Union average for women changes its base.** The OECD files most years before 2005 under 28 countries and the rest under 27, and the two do not join up. Do not draw them as one line.
- **Two zeros were removed.** The source gives 0 for women in Croatia in 1990 and 1992, which cannot be an age.

## Source and licence

OECD, [Pensions at a Glance database](https://data-explorer.oecd.org/vis?df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_PAG%40DF_PAG&df%5Bag%5D=OECD.ELS.SPD), "Effective labour market exit age". Credit it as: OECD (2025), Pensions at a Glance database, https://data-explorer.oecd.org, accessed on 26 December 2026. The OECD explains the measure in [Pensions at a Glance 2025](https://www.oecd.org/en/publications/pensions-at-a-glance-2025_e40274c1-en/full-report/effective-age-of-labour-market-exit_fd1212b7.html).

"OECD data and the API service are offered subject to your acceptance of OECD Terms and Conditions" ([OECD Data API documentation](https://gitlab.algobank.oecd.org/public-documentation/dotstat-migration/-/raw/main/OECD_Data_API_documentation.pdf)). Under the [OECD Terms and Conditions](https://www.oecd.org/en/about/terms-conditions.html) you may reuse the data, commercially too, if you credit the OECD. The terms warn that some OECD data may be partly owned by others or carry further restrictions, and that it is up to you to check. This dataset's own description names no other owner, restriction or licence.

## Upkeep

Updated monthly by a scheduled job, when the OECD publishes new figures. They usually come with Pensions at a Glance, every two years; the last edition came out in late 2025.
