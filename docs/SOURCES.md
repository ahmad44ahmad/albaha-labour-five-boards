# Sources, and what may be said from them

| File | What it is | Read |
|---|---|---|
| `sources/datasaudi-labour-2026-12-23.json` | GASTAT and SAMA tables as DataSaudi (Ministry of Economy and Planning) republishes them; the queries are inside, key `q` | 2026-12-23 |
| `sources/series-excerpt.json` | 13 rows, without the register's working remarks, from the regional series of the unified register: private sector, establishments, employment ratio, labour cases, associations | 2026-12-23 |
| `sources/labour-events.json` | the choice of events, their wording where it is narrower than the register's, their figures | each event opened at its public source |

`tools/verify/check-copy.mjs` recomputes every figure below; `tools/verify/simulator.mjs` recomputes board 5 by search.
The Kingdom is the sum of the 13 regions for counts, and GASTAT's own Kingdom table for rates.

## Claims

| Claim | Basis | What qualifies it (and where the page says so) |
|---|---|---|
| Women's share of Saudis in GOSI 17.4% (2017-Q1, 13th) to 45.4% (2026-Q2, 6th); Kingdom 29.0 to 40.6 | counts, end of quarter | Saudi men fell from 7,042 to 4,848, which lifts the share: with men constant it would be 36%, 12th of 13. Same board. |
| Largest rise of the 13 regions, +28.1 points | same | 4.6 points came in one quarter, 2022-Q3, the quarter in which the source's inconsistent split ends. The footer says so. |
| Private sector: 6,261 Saudis of 48,046 (13.0%; Kingdom 19.8%), women 47.5% of them (Kingdom 41.9%), 2026-Q2 | Ministry open data, file ebd91341-6c2b-4a6f-9c84-830cb66c4941, through the series rows | A count of its own: never added to, subtracted from or joined with GOSI (8,887 of 43,091), which covers government staff under its law. The file opens only after sign-in: the counts were read in it when the series was built; **the two women's shares were recorded from it and have not been read again**. The footer says «كما دُوّنتا». |
| Saudis in the private sector fell by 154 from 2024-Q4 to 2026-Q2 while all workers rose by 1,177 | same, both files | stays on the page |
| 26,568 establishments (2024); 11,000 micro, small and medium (2024) | Ministry open data; Monsha'at | two files, two definitions: branches counted, and a size class in round thousands. No share of one in the other. |
| Remote work, 23/1/2016, «لزيادة فرص المواطنات خصوصاً» | Al-Eqtisadiah, article 1024044 | the article itself puts women citizens first and citizens in general second; the register's row had lost the emphasis. A decision of its year, not a cause. |
| «وعد الباحة», April 2026: more than 30,000 training places to 2028, more than 1,500 visitors, under the Emir's patronage, the Deputy Minister for Labour present | the ministry's release, 15/4/2026, read again 2026-12-23 | the register's row 968 is told inside 969: this one release covers both. It says patronage, not that the Emir opened it. |
| 2027-Q1 starts a new baseline | Ministry of Health through SPA, N2741645 (2/12/2026): actual transfer to the last ten health clusters begins January 2027; Al-Baha's is one of them (Ajel, 3/12/2026); the ministry's FAQ (Makkah newspaper, 8/6/2024): contracts under labour law and social insurance law | staff may decline; no number for Al-Baha was found published. When 2027 is added, no line of the registers may cross 2027-Q1. |
| Unemployment gap 5.9 points (2019) to 2.4 (last four quarters) | averages of quarterly rates | "2026" is the last four quarters. 2026-Q1 touched 6.5% (women 7.7%, under the Kingdom's 9.0%) and Q2 went back to 8.9% (14.6%): both are in the lead, ringed on the chart and in the tooltip. |
| Employed out of all Saudis: 37.6% against 45.9% (2025-Q4), 37.4% against 45.5% (2026-Q2) | GASTAT; the Kingdom's = participation x (1 - unemployment) | the formula gives the published 45.94% for 2025-Q4. Always the same quarter for both. |
| Women's pay = 89% of men's, private sector 2022, 3rd of 22 offices | SAMA | averages, not equal work; both are low; it was 97% in 2016. The card says all three. |
| One job = 356; six more women pass the next region | 2026-Q2 counts | arithmetic with the other regions held still |
| 870 more Saudis reach the Kingdom's share in jobs that exist, 1,125 in new jobs | 22.6% of 43,091, or of 43,091 plus the new jobs | the footer states which total is assumed |
| 47 labour cases completed, 9.8 per 10,000 private-sector workers; Kingdom 5.5 | Ministry of Justice through Al-Watan, article 1182545, start of 2026 to early July | a small number: the rate stands beside it, and it is about twice the Kingdom's |
| 137 friendly-settlement claims 2020 to 2022, 53 settled (38.7%; all offices in the file 56.0%) | Ministry open data, earlier reading; the file could not be opened again | footnote only |
| 199 associations (November 2026); 100 young people on two-year contracts (2024) and a memorandum for 100 contracts (2025) | SPA N2732502; the events of board 4 | two separate things: never "200 contracts" |

## The source's inconsistent quarters

In DataSaudi's GOSI table, from 2019-Q4 to 2022-Q2 except 2021-Q1, Saudis in the Northern Borders jump from 6,009 to 18,374 and more while
Madinah falls from 63,296 to 45,400. Both return in 2021-Q1, leave again, and return for good in 2022-Q3. The live platform gave the same
values on 2026-12-23. It is not a clean exchange between the two: other regions move at the same steps, some of them much (women in Qassim +24% then -20% around
2021-Q1), and non-Saudis show the same pattern. The Kingdom's share of women rises 1.6 points in 2021-Q1 alone and falls back: the footer says so. The table gives no reason. The Kingdom's total of Saudis has no step, both ends of the series lie outside, and both regions stand above Al-Baha before,
through and after, so its place in the women's share does not turn on them (nor in the two registers together, where both stand below it all
through). **Its two growth ranks do**: in 2019 to 2022 a yearly mean puts one region or the other on the wrong side of Al-Baha, so board 3 gives growth
no rank in those years, leaves it out of the headline counts and says why. `tools/data/build-data.mjs` finds such quarters by rule (a region's count moving by more than a
quarter in one quarter of a year, and back), so a corrected source clears the mark by itself. Board 1 draws the two lines broken; board 3 draws the
two dots open and leaves their values out of its scales.

## Still open

- Whether the unit counted in social insurance changed at 2023-Q1, from participants to subscribers, is not settled. DataSaudi labels all 38 quarters
  as participants, and nothing steps at 2023-Q1 (the Kingdom's Saudis +1.9%, Al-Baha's -2.3%, both ordinary). GASTAT's own method note has not been read.
- The two women's shares of the private sector (above) have not been read again at their source.

## Never said

- GOSI as "the private sector", or its share as «نسبة توطين». A sum, difference or line across two sources.
- A national decision as the cause of a local number. Remote work is listed as a decision of 2016, not as the reason for the women's rise.
- «وعد الباحة» with more than 2,000 visitors: the ministry's page says more than 1,500.
- The 2021 agreement as anything but one with STC; the caravan as reaching "all governorates": the posts name four.
- 80% for all four health professions: physiotherapy and clinical nutrition 80%, laboratories 70%, radiology 65%.
