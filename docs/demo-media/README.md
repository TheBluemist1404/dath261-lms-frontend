# Demo media

The demo courses seeded by the backend (`pnpm db:seed:dev` in dath261-lms-backend) point their video and
file blocks at these files, which Vercel serves from `public/demo/`:

| File | Used by | What it is |
| --- | --- | --- |
| [`graph-search.mp4`](../../public/demo/graph-search.mp4) | Algorithms, "Graph search lecture" (VIDEO) | 2:30 silent slide lecture with on-screen captions, 1280×720 H.264. 1:35 starts "BFS step by step", the part the seeded workspace page references. |
| [`week-1-slides.pdf`](../../public/demo/week-1-slides.pdf) | Algorithms, "Week 1 slides" (FILE) | 14 slides on graphs, BFS and Dijkstra |
| [`normal-forms.pdf`](../../public/demo/normal-forms.pdf) | Databases, "Normal forms handout" (FILE) | 2-page handout on 1NF to BCNF |

The team made all three for this project with the scripts in this folder, so there are no third-party
licences to track. Rerun the scripts to change them, then update `sizeBytes` and `durationSeconds` in the
backend seed.
