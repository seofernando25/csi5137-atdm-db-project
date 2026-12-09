# Project 2 report: LaTeX source

- `main.pdf` is the submission PDF: 10 pages, two columns, 11 pt Times New Roman.
- Build with XeLaTeX or Tectonic from this folder: `tectonic main.tex` (or `xelatex main.tex` twice).
  Times New Roman is used when installed locally; bold and italic fall back to Liberation Serif, which has identical metrics. Without Times New Roman, the build uses Liberation Serif throughout.
- Sources:
  - `sec_a.tex`: Sections 1 to 6 (introduction, problem, related work, protocol, journey, audit).
  - `sec_b.tex`: Sections 7 to 12 (results, curve shape, validity, accounting, sensitivity, reproducibility, conclusion).
  - `disclosure.tex`: the AI-use statement.
  - `refs.tex`: the references.
- `figures/` (extracted from the supplied draft assets):
  - `fig_reproduction.png`: reproduced Figure 2, four panels, page 1;
  - `fig_oracles.png`: execution pairs from Project 1, Section 3;
  - `fig_scaling.png`: normalized scaling fits, Section 8.
- The underlying measurements, patch and runners remain in `../project2-reproduction/graph-reproduction/`; every number in this report is recalculated from those logs.
