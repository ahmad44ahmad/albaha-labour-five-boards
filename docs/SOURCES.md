# Sources, and what may be said from them

| File | What it is | Read |
|---|---|---|
| `sources/datasaudi-labour-2026-12-23.json` | GASTAT and SAMA tables as DataSaudi (Ministry of Economy and Planning) republishes them; the queries are inside, key `q` | 2026-12-23 |
| `sources/series-excerpt.json` | 18 rows, without the register's working remarks, from the regional series of the unified register: private sector, establishments, employment ratio, labour cases, associations, population, government terminations, social security | 2026-12-23; the last three subjects and the establishments of 2023 copied 2026-12-25. When each was read at its source stands with its claim |
| `sources/governorates-2022.json` | the ten governorates in the 2022 census: sums of the rows of GASTAT's own file on the open data platform | 2026-12-25 |
| `sources/beneficiaries-2022.json` | the basic beneficiaries of social security in 2022 by region and by «حالة الاهلية»: counts of the rows of the Ministry's file 248a0cab, none of them copied | 2026-12-25 |
| `sources/labour-events.json` | the choice of events, their wording where it is narrower than the register's, their figures | each event opened at its public source |

`tools/verify/check-copy.mjs` recomputes every figure below that the page or its data hold; `tools/verify/simulator.mjs` recomputes board 5 by search.
A figure marked † was read once at its source and has no check behind it: its file is not in `sources/`.
The Kingdom is the sum of the 13 regions for counts, and GASTAT's own Kingdom table for rates.

## Claims

| Claim | Basis | What qualifies it (and where the page says so) |
|---|---|---|
| Women's share of Saudis in GOSI 17.4% (2017-Q1, 13th) to 45.4% (2026-Q2, 6th); Kingdom 29.0 to 40.6 | counts, end of quarter | Saudi men fell from 7,042 to 4,848, which lifts the share: with men constant it would be 36%, 12th of 13. Same board. |
| The share had the men stayed as many as in 2017-Q1, for the quarter on screen: 19.5% and last in 2019-Q4 (in fact 22.7%, 12th), 31.6% and 12th in 2022-Q4 (in fact 34.8%, also 12th), 36.4% and 12th in 2026-Q2 | counts of the same table: the women of the quarter beside the men of 2017-Q1, the other regions as they were | arithmetic, not a forecast. The men were more than in 2017-Q1 in 12 of the 114 states (38 quarters, three registers), so an earlier quarter is not introduced by "when men are fewer". In the two registers together its place is not given in four quarters: see "inconsistent quarters" below. |
| Women in Al-Baha's social insurance: most in 2025-Q4 (4,155), then 4,039 in 2026-Q2 (-116); men 5,007 to 4,848 (-159) in the same two quarters | same | both fell, and the share moved by a tenth of a point: 45.35% and 45.45%, both 45.4% once rounded. Said as "rounded", never as "unchanged". No reason is given. |
| Largest rise of the 13 regions, +28.1 points | same | 4.6 points came in one quarter, 2022-Q3, the quarter in which the source's inconsistent split ends. The footer says so. |
| Private sector: 6,261 Saudis of 48,046 (13.0%; Kingdom 19.8%), women 47.5% of them (Kingdom 41.9%), 2026-Q2 | Ministry open data, file ebd91341-6c2b-4a6f-9c84-830cb66c4941, through the series rows | A count of its own: never added to, subtracted from or joined with GOSI (8,887 of 43,091), which covers government staff under its law. The file opens only after sign-in: the counts were read in it when the series was built; **the two women's shares were recorded from it and have not been read again**. The footer says «كما دُوّنتا». |
| Saudis in the private sector fell by 154 from 2024-Q4 to 2026-Q2 while all workers rose by 1,177 and non-Saudis by 1,331 (40,454 to 41,785) | same, both files | stays on the page. The non-Saudis are the ministry's workers less the ministry's Saudis: one count, so here a subtraction is right. |
| 26,568 establishments (2024); 11,000 micro, small and medium (2024) | Ministry open data; Monsha'at | two files, two definitions: branches counted, and a size class in round thousands. No share of one in the other. |
| Establishments 25,767 (2023) to 26,568 (2024): +801, +3.1%; Kingdom +12.3% | Ministry open data, files 7d0b5143 and 4b7eb92f, both read again 2026-12-25 | the ministry's count, branches included, in both years; in both, the 13 regions add up to the Kingdom's total. In the 2024 file main offices and branches fall 23,999† short of that total, so no split between them is quoted. Not to be divided by the 11,000. |
| 558 government terminations in Al-Baha, 2026-Q2 (Kingdom 23,207): 398 early retirements, 390 of them teaching staff, 115 transfers to another system, 45 others | Ministry open data: Al-Baha's file d5dae05b, the Kingdom's d2d823ad, read 2026-12-22; the 390 from the register's audit of the first | Saudis and others, one quarter. Board 1's civil service counts Saudis only, from GASTAT: neither is subtracted from the other, and the 558 do not explain its fall. The file does not say where the 115 went. The transfer of the health cluster begins in January 2027 and is another matter. |
| Saudis in Al-Baha's civil service: 23,035 in 2026-Q1, 22,527 in 2026-Q2 (-508) | GASTAT through DataSaudi, end of quarter | two quarters in a row, against the rule of comparing the same quarter: it is the change inside the one quarter that the 558 above also cover, and the page says "in this quarter" (against 2025-Q2 it is -823). The two stand side by side in one tooltip as two counts of two sources, neither explaining the other. |
| Saudis in the two registers together: most in 2021-Q1 (34,946), 31,414 in 2026-Q2 | GASTAT through DataSaudi, social insurance and civil service | 2021-Q1 is itself consistent, but it stands alone between quarters whose split of the regions is not, and Al-Baha's own social insurance goes 8,404, 8,852, 7,975 around it. So the peak is given with a caution of its own, and no fall is counted from it. |
| 1,566 social security beneficiaries empowered in 2024 (Kingdom 107,010): 17.6 for each 100 basic beneficiaries (Kingdom 18.0) | the ministry's report through Al-Watan, article 1159602 (15/1/2025), read again 2026-12-25; 8,891 and 594,746 beneficiaries, Ministry open data, file 248a0cab, both its parts counted 2026-12-25 | the numerator is of 2024, the denominator of 2022: a measure of size, not a success rate. "Empowered" covers an employment and an economic track, with no split for Al-Baha: never "employed". The article dates Al-Baha's figure to "the third quarter" and the total to 2024; its 13 regions add up to exactly 107,010, so we read the figure as part of the 2024 total: our inference, only the report can settle it. All rows of the 2022 file are "basic" beneficiaries, but its column «حالة الاهلية» marks 1,563 of the 8,891 (103,677 in the Kingdom) «غير مؤهل», a term the file does not define; without them the rates are 21.4 and 21.8, and Al-Baha stays just below the Kingdom. The 17.6 is kept, on all whom the file calls «اساسي» (Ahmad, 2026-12-25). |
| 339,174 people in Al-Baha (Kingdom 32,175,224), and in each of its ten governorates | census 2022, GASTAT's file d077477f on the open data platform | the file is in English, has no totals and does not itself say "census": each figure is a sum of its rows, the Kingdom's sum is the census total, and the Arabic names were matched by hand. The register first held 31,608 for Qilwah and corrected it (the remark stands in its `REF-POP` row); the file gives 31,197, and only with it do the ten add up. Never joined to a later yearly estimate. |
| Remote work, 23/1/2016, «لزيادة فرص المواطنات خصوصاً» | Al-Eqtisadiah, article 1024044 | the article itself puts women citizens first and citizens in general second; the register's row had lost the emphasis. A decision of its year, not a cause. |
| «وعد الباحة», April 2026: more than 30,000 training places to 2028, more than 1,500 visitors, under the Emir's patronage, the Deputy Minister for Labour present | the ministry's release, 15/4/2026, read again 2026-12-23 | the register's row 968 is told inside 969: this one release covers both. It says patronage, not that the Emir opened it. |
| 2027-Q1 starts a new baseline | Ministry of Health through SPA, N2741645 (2/12/2026): actual transfer to the last ten health clusters begins January 2027; Al-Baha's is one of them (Ajel, 3/12/2026); the ministry's FAQ (Makkah newspaper, 8/6/2024): contracts under labour law and social insurance law | staff may decline; no number for Al-Baha was found published. When 2027 is added, no line of the registers may cross 2027-Q1. |
| Unemployment gap 5.9 points (2019) to 2.4 (last four quarters) | averages of quarterly rates | "2026" is the last four quarters. 2026-Q1 touched 6.5% (women 7.7%, under the Kingdom's 9.0%) and Q2 went back to 8.9% (14.6%): both are in the lead, ringed on the chart and in the tooltip. |
| Participation in Al-Baha is under the Kingdom's in every year since 2020, for all, women and men; it rose from 2021 to 2022, fell a little from 2023 to 2024, and again from 2025 to the last four quarters (all: 41.9 to 46.8, 45.3 to 44.4, 42.1 to 41.4) | GASTAT through DataSaudi, averages of quarterly rates | said only inside a span estimated one way: the cuts are those of unemployment, for the regional table's own total row leaves the Kingdom's in the same eight quarters, 2021 and 2022; against that row too Al-Baha is under in both years. Before 2020 it is not one-sided: women stood above the Kingdom in 2017 and 2019, men in 2016. "2025" and "the last four quarters" share two quarters. In 2018 both sexes together have the first two quarters only; women and men have all four. |
| The highest quarter of each year's unemployment, in its tooltip | the four quarterly rates of the year (three in 2016) | sample estimates that swing: which quarter, not why. In 2018 two quarters are equal at 14.8% and both are named. The last four quarters are not a year: their tooltip gives the two of 2026. |
| Al-Baha's place in the employment ratio: 12th of 13 in 2026-Q2 for all (37.4%; Kingdom 45.5%) and for women, 11th for men; in 2025-Q4 11th, 13th and 10th | the regional table, one quarter | the place of that quarter alone: it was 10th in 2026-Q1. Never joined to 2023 (40.2% in Q1): the questionnaire changed in 2025. On the average of the last four quarters the place is another. |
| Employed out of all Saudis: 37.6% against 45.9% (2025-Q4), 37.4% against 45.5% (2026-Q2) | GASTAT; the Kingdom's = participation x (1 - unemployment) | the formula gives the published 45.94% for 2025-Q4. Always the same quarter for both. |
| Women's pay = 89% of men's, private sector 2022, 3rd of 22 offices | SAMA | averages, not equal work; both are low; it was 97% in 2016. The card says all three. |
| Average pay of Saudis in the private sector, Al-Baha's office, 2016 to 2022: women 3,219 to 4,025 riyals, men 3,309 to 4,540 | SAMA, office 19 of the same table | averages of whoever was employed that year, not the pay of one job and not equal work; not adjusted for prices. No decision of those years is given as the cause. |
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
through). Its place *had the men stayed as many as in 2017-Q1* is another matter: in the two registers together,
in 2019-Q4, 2020-Q1, 2022-Q1 and 2022-Q2, Madinah stands above that share, and below it in the nearest consistent quarters on both sides, so board 1 gives
the share there and no place, and says why. **Its two growth ranks do**: in 2019 to 2022 a yearly mean puts one region or the other on the wrong side of Al-Baha, so board 3 gives growth
no rank in those years, leaves it out of the headline counts and says why. `tools/data/build-data.mjs` finds such quarters by rule (a region's count moving by more than a
quarter in one quarter of a year, and back), so a corrected source clears the mark by itself. Board 1 draws the two lines broken; board 3 draws the
two dots open and leaves their values out of its scales.

## Still open

- Whether the unit counted in social insurance changed at 2023-Q1, from participants to subscribers, is not settled. DataSaudi labels all 38 quarters
  as participants, and nothing steps at 2023-Q1 (the Kingdom's Saudis +1.9%, Al-Baha's -2.3%, both ordinary). GASTAT's own method note has not been read.
- The two women's shares of the private sector (above) have not been read again at their source.
- The 390 teaching staff among the 398 early retirements stand in the register's audit; the later reading of the file kept only the 558, 398 and 115.
- The ministry's own report on empowerment in 2024 was not found: its figures were read in the newspaper.
- What «غير مؤهل» means in the 2022 file of beneficiaries is not known. The 17.6 counts everyone the file calls «اساسي».

## Never said

- GOSI as "the private sector", or its share as «نسبة توطين». A sum, difference or line across two sources.
- A national decision as the cause of a local number. Remote work is listed as a decision of 2016, not as the reason for the women's rise.
- The 558 terminations as the reason for the fall in the civil service, or the 115 transfers as transfers to the health cluster.
- The empowered beneficiaries as people employed, or Al-Baha as "the least" of the regions in them: it is the smallest region, and its rate is close to the Kingdom's.
- Women's participation as fallen from 34.9% to 27.1%, or men's from 64.1% to 56.3%: each number is right (2022-Q3 and 2026-Q2; 2022-Q1 and 2026-Q2), but two changes of method lie between them. Each stands in the tooltip of its own year.
- «وعد الباحة» with more than 2,000 visitors: the ministry's page says more than 1,500.
- The 2021 agreement as anything but one with STC; the caravan as reaching "all governorates": the posts name four.
- 80% for all four health professions: physiotherapy and clinical nutrition 80%, laboratories 70%, radiology 65%.
