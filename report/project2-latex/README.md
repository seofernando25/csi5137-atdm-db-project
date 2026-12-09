# Project 2 report: LaTeX source

- `main.pdf` is the submission PDF: two columns, 11 pt Times New Roman.
- Build with Tectonic from this folder: `tectonic main.tex` (or `xelatex main.tex` twice).
  Times New Roman is used when installed locally; bold and italic fall back to Liberation Serif, which has identical metrics.
- Sources:
  - `sec_a.tex`: Sections 1 to 6 (introduction, problem, related work, protocol, journey, audit).
  - `sec_b.tex`: Sections 7 to 12 (results, curve shape, validity, accounting, sensitivity, reproducibility, conclusion).
  - `disclosure.tex`: the AI-use statement.
  - `refs.tex`: the references.
- `figures/` (all native vector PDFs regenerated from repository sources):
  - `fig_reproduction.pdf`: normalized reproduction vs published CODDTest Figure 2 (page 1);
  - `fig_oracles.pdf`: TikZ vector diagram of the four reproduced MySQL 8.0.32 cases (`fig_oracles.tex`);
  - `fig_seeds.pdf`: per-seed absolute completed checks and latency with shaded min–max ribbon (Section 6);
  - `fig_scaling.pdf`: log-residual candidate scaling fits (Section 8);
  - `make_figures.py`, `paper.mplstyle`, `tikzstyle.tex`: scripts and styles to regenerate all vector figures.
- The underlying measurements, patch and runners remain in `../project2-reproduction/graph-reproduction/` and `../project2-reproduction/artifacts/`.
