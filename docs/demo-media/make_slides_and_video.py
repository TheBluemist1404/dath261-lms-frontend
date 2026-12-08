"""Nodus demo media: the Algorithms week 1 slides PDF and the frames of the lecture video.

Usage (Python 3 + Pillow, Inter fonts installed under /usr/share/fonts/opentype/inter/):
  python3 make_slides_and_video.py ../../public/demo/week-1-slides.pdf pdf
  python3 make_slides_and_video.py /tmp/frames video
  ffmpeg -framerate 1 -i /tmp/frames/f%04d.png -f lavfi -i anullsrc=r=44100:cl=mono -shortest \
    -r 10 -c:v libx264 -preset slow -crf 26 -tune stillimage -pix_fmt yuv420p -g 20 \
    -c:a aac -b:a 32k -movflags +faststart ../../public/demo/graph-search.mp4
"""
import sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
W, H = 1280, 720
INK = "#121212"; CANVAS = "#fff7e6"; YELLOW = "#ffd23f"; LILAC = "#c3b5ff"
MINT = "#7be0b4"; CORAL = "#ff8a65"; SKY = "#8fd3ff"; WHITE = "#ffffff"; MUTED = "#4f4a42"
F = "/usr/share/fonts/opentype/inter/"
def font(w, s): return ImageFont.truetype(F + f"Inter-{w}.otf", s)
H1, H2, BODY, SMALL, MONO = font("Bold", 56), font("Bold", 34), font("Regular", 28), font("Medium", 20), ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 26)

NODES = {"A": (180, 260), "B": (360, 150), "C": (360, 370), "D": (560, 150), "E": (560, 370), "F": (740, 260)}
EDGES = [("A", "B", 4), ("A", "C", 2), ("B", "D", 5), ("C", "E", 3), ("B", "E", 1), ("D", "F", 2), ("E", "F", 6)]
LEVEL = {"A": 0, "B": 1, "C": 1, "D": 2, "E": 2, "F": 3}

def box(d, xy, fill, shadow=8, width=4):
    x0, y0, x1, y1 = xy
    d.rectangle((x0 + shadow, y0 + shadow, x1 + shadow, y1 + shadow), fill=INK)
    d.rectangle(xy, fill=fill, outline=INK, width=width)

def base(title, kicker, page=None):
    im = Image.new("RGB", (W, H), CANVAS); d = ImageDraw.Draw(im)
    box(d, (40, 30, W - 48, 130), WHITE)
    d.rectangle((40, 30, 64, 130), fill=YELLOW, outline=INK, width=4)
    d.text((88, 42), kicker.upper(), font=SMALL, fill=MUTED)
    d.text((88, 66), title, font=H2, fill=INK)
    d.text((W - 360, 680), "CO3103 · Algorithms · Week 1", font=SMALL, fill=MUTED)
    if page: d.text((60, 680), page, font=SMALL, fill=MUTED)
    return im, d

def bullets(d, items, x=80, y=180, gap=58, width=1100):
    for it in items:
        d.rectangle((x, y + 12, x + 14, y + 26), fill=INK)
        d.text((x + 32, y), it, font=BODY, fill=INK); y += gap

def graph(d, ox=0, oy=0, visited=(), frontier=(), current=None, weights=False, dist=None):
    for a, b, w in EDGES:
        (x0, y0), (x1, y1) = NODES[a], NODES[b]
        d.line((x0 + ox, y0 + oy, x1 + ox, y1 + oy), fill=INK, width=5)
        if weights:
            mx, my = (x0 + x1) / 2 + ox, (y0 + y1) / 2 + oy
            d.rectangle((mx - 18, my - 18, mx + 18, my + 18), fill=WHITE, outline=INK, width=3)
            d.text((mx, my), str(w), font=SMALL, fill=INK, anchor="mm")
    for n, (x, y) in NODES.items():
        fill = WHITE
        if n in visited: fill = MINT
        if n in frontier: fill = YELLOW
        if n == current: fill = CORAL
        x, y = x + ox, y + oy
        d.ellipse((x - 40 + 6, y - 40 + 6, x + 40 + 6, y + 40 + 6), fill=INK)
        d.ellipse((x - 40, y - 40, x + 40, y + 40), fill=fill, outline=INK, width=5)
        d.text((x, y), n, font=H2, fill=INK, anchor="mm")
        if dist and n in dist:
            d.text((x, y - 62), dist[n], font=SMALL, fill=INK, anchor="mm")

def legend(d, x, y):
    for i, (c, t) in enumerate([(CORAL, "current"), (YELLOW, "in queue"), (MINT, "visited")]):
        d.rectangle((x, y + i * 40, x + 26, y + 26 + i * 40), fill=c, outline=INK, width=3)
        d.text((x + 40, y + i * 40), t, font=SMALL, fill=INK)

# BFS trace from A, neighbours in alphabetical order.
BFS = [
    ("Start: put A in the queue", [], ["A"], None),
    ("Dequeue A, enqueue B and C", ["A"], ["B", "C"], "A"),
    ("Dequeue B, enqueue D and E", ["A", "B"], ["C", "D", "E"], "B"),
    ("Dequeue C: E is already queued", ["A", "B", "C"], ["D", "E"], "C"),
    ("Dequeue D, enqueue F", ["A", "B", "C", "D"], ["E", "F"], "D"),
    ("Dequeue E: nothing new", ["A", "B", "C", "D", "E"], ["F"], "E"),
    ("Dequeue F: queue empty, done", ["A", "B", "C", "D", "E", "F"], [], "F"),
]

def bfs_slide(step, page=None):
    caption, visited, queue, cur = BFS[step]
    im, d = base("BFS step by step", "Breadth-first search", page)
    box(d, (60, 170, 860, 640), WHITE)
    graph(d, ox=20, oy=150, visited=visited, frontier=queue, current=cur)
    box(d, (900, 170, W - 60, 420), LILAC)
    d.text((924, 186), "Queue (front → back)", font=SMALL, fill=INK)
    qx = 924
    for n in queue:
        d.rectangle((qx, 230, qx + 52, 282), fill=YELLOW, outline=INK, width=3)
        d.text((qx + 26, 256), n, font=H2, fill=INK, anchor="mm"); qx += 62
    if not queue: d.text((924, 236), "(empty)", font=BODY, fill=INK)
    d.text((924, 310), f"Step {step + 1} of {len(BFS)}", font=SMALL, fill=INK)
    order = "".join(visited) if visited else "–"
    d.text((924, 350), "Visit order: " + " ".join(order), font=SMALL, fill=INK)
    legend(d, 924, 460)
    d.text((80, 600), caption, font=BODY, fill=INK)
    return im

def title_slide(page=None):
    im = Image.new("RGB", (W, H), CANVAS); d = ImageDraw.Draw(im)
    box(d, (80, 120, W - 88, 520), YELLOW, shadow=14, width=5)
    d.text((120, 160), "CO3103 · ALGORITHMS · WEEK 1", font=SMALL, fill=INK)
    d.text((120, 210), "Graph search", font=font("Bold", 96), fill=INK)
    d.text((120, 340), "Breadth-first search, and a first look at Dijkstra", font=BODY, fill=INK)
    d.text((120, 440), "Nodus demo lecture · made for the DATH 261 project", font=SMALL, fill=INK)
    return im

def graph_slide(page=None):
    im, d = base("What is a graph?", "Basics", page)
    box(d, (60, 170, 860, 640), WHITE); graph(d, ox=20, oy=150)
    box(d, (900, 170, W - 60, 640), SKY)
    y = 190
    for t in ["G = (V, E)", "V: vertices A–F", "E: 7 edges", "Undirected here", "", "Road maps, links,", "course prerequisites"]:
        d.text((924, y), t, font=BODY, fill=INK); y += 46
    return im

def repr_slide(page=None):
    im, d = base("Adjacency list", "Representation", page)
    box(d, (60, 170, 640, 640), WHITE)
    adj = {}
    for a, b, _ in EDGES: adj.setdefault(a, []).append(b); adj.setdefault(b, []).append(a)
    y = 190
    for n in sorted(adj):
        d.text((90, y), f"{n}: {', '.join(sorted(adj[n]))}", font=MONO, fill=INK); y += 64
    box(d, (690, 170, W - 60, 640), MINT)
    y = 190
    for t in ["Space O(V + E)", "Neighbours of v in", "O(deg v)", "", "Matrix: O(V²) space,", "fine for dense graphs"]:
        d.text((714, y), t, font=BODY, fill=INK); y += 50
    return im

def bfs_idea_slide(page=None):
    im, d = base("BFS: explore level by level", "Breadth-first search", page)
    box(d, (60, 170, 860, 640), WHITE)
    graph(d, ox=20, oy=150)
    colors = [CORAL, YELLOW, MINT, SKY]
    for n, (x, y) in NODES.items():
        d.rectangle((x + 20 + 30, y + 150 + 26, x + 20 + 74, y + 150 + 56), fill=colors[LEVEL[n]], outline=INK, width=2)
        d.text((x + 20 + 52, y + 150 + 41), f"L{LEVEL[n]}", font=SMALL, fill=INK, anchor="mm")
    box(d, (900, 170, W - 60, 640), YELLOW)
    y = 190
    for t in ["Use a FIFO queue", "Mark when enqueued", "Level = hops from", "the start node", "", "Time O(V + E)"]:
        d.text((924, y), t, font=BODY, fill=INK); y += 50
    return im

def dijkstra_slide(page=None):
    im, d = base("Weighted edges: Dijkstra", "Shortest paths", page)
    box(d, (60, 170, 860, 640), WHITE)
    dist = {"A": "0", "B": "4", "C": "2", "D": "9", "E": "5", "F": "11"}
    graph(d, ox=20, oy=150, weights=True, dist=dist, visited=list(NODES))
    box(d, (900, 170, W - 60, 640), CORAL)
    y = 190
    for t in ["Priority queue by", "distance so far", "Relax each edge", "", "Needs weights ≥ 0", "O((V + E) log V)"]:
        d.text((924, y), t, font=BODY, fill=INK); y += 50
    return im

def summary_slide(page=None):
    im, d = base("Summary", "Wrap-up", page)
    bullets(d, ["A graph is vertices plus edges", "Adjacency lists keep BFS at O(V + E)",
                "BFS uses a queue and finds fewest-hop paths", "Dijkstra uses a priority queue for weights",
                "Next: take Quiz 1 in the course"])
    return im

def pseudo_slide(page=None):
    im, d = base("BFS pseudocode", "Breadth-first search", page)
    box(d, (60, 170, W - 60, 640), WHITE)
    code = ["BFS(G, s):", "  for v in V: visited[v] = false", "  visited[s] = true; Q = [s]",
            "  while Q not empty:", "    u = Q.dequeue()", "    for v in adj[u]:",
            "      if not visited[v]:", "        visited[v] = true", "        Q.enqueue(v)"]
    y = 190
    for line in code: d.text((90, y), line, font=MONO, fill=INK); y += 48
    return im

if __name__ == "__main__":
    mode = sys.argv[2]
    if mode == "pdf":
        makers = [title_slide, graph_slide, repr_slide, bfs_idea_slide, pseudo_slide]
        pages = [m() for m in makers] + [bfs_slide(i) for i in range(len(BFS))] + [dijkstra_slide(), summary_slide()]
        pages[0].save(OUT, save_all=True, append_images=pages[1:], resolution=96, quality=85,
                      title="Week 1 slides: Graph search", author="DATH 261 team")
    else:
        # Video frames, one per second, with a progress bar and clock. 150 s total.
        # Segments chosen so 1:35 (95 s) is the first BFS step-by-step slide.
        seg = [(0, 10, lambda s: title_slide()), (10, 35, lambda s: graph_slide()),
               (35, 60, lambda s: repr_slide()), (60, 80, lambda s: bfs_idea_slide()),
               (80, 95, lambda s: pseudo_slide()),
               (95, 130, lambda s: bfs_slide(min((s - 95) // 5, len(BFS) - 1))),
               (130, 142, lambda s: dijkstra_slide()), (142, 150, lambda s: summary_slide())]
        total = 150
        for s in range(total):
            for a, b, fn in seg:
                if a <= s < b: im = fn(s); break
            d = ImageDraw.Draw(im)
            d.rectangle((0, H - 8, W, H), fill=WHITE)
            d.rectangle((0, H - 8, int(W * (s + 1) / total), H), fill=INK)
            d.text((W - 60, 40), f"{s // 60}:{s % 60:02d}", font=SMALL, fill=MUTED, anchor="ra")
            im.save(f"{OUT}/f{s:04d}.png")
