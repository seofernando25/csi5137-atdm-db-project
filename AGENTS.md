# Project guide

CSI 5137 course project: four historical MySQL bug reproductions and study material.

Completion for reproduction changes means the bug-specific assertions still produce:
`PASS: 4/4 representative MySQL bugs reproduced on MySQL 8.0.32.`
For documentation or presentation changes, keep the scientific claims consistent with
that evidence. The transaction replay uses Troc’s MVCC oracle, not WriteCheck itself;
these demos do not replicate the papers’ full evaluations.

Use the references relevant to the task:

- [README.md](README.md): scope, commands, and repository conventions.
- [repro/README.md](repro/README.md): cases, expected mismatches, and Troc pin.
- [compose.yaml](compose.yaml) and [scripts/setup.sh](scripts/setup.sh): runtime setup.
- [obsidian/README.md](obsidian/README.md): study paths and concept organization.
- [presentation/v2/README.md](presentation/v2/README.md): presentation sources and regeneration.
- [presentation/video/README.md](presentation/video/README.md): zero-cut WebGL2 presentation film and its tooling.

Upstream clones and build output are local dependencies; see [.gitignore](.gitignore).
