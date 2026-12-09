"""Generate native vector PDF figures for Project 2 using the Project 1 paper style."""
import sys
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.ticker import FuncFormatter
from scipy.optimize import least_squares

HERE = Path(__file__).resolve().parent
DATA_DIR = HERE.parent.parent / "project2-reproduction" / "graph-reproduction"
sys.path.insert(0, str(DATA_DIR))
import common  # noqa: E402

for font_path in Path.home().glob("Library/Fonts/LiberationSans*.ttf"):
    font_manager.fontManager.addfont(str(font_path))
plt.style.use(str(HERE / "paper.mplstyle"))

BLUE = "#0072B2"
ORANGE = "#D55E00"
GREEN = "#2F855A"
SEED_COLORS = ["#6B7280", "#8C564B", "#0072B2"]
SEED_STYLES = ["--", ":", "-."]
SEED_MARKERS = ["o", "^", "s"]

d = common.PD.astype(float)
us, tests = common.load()  # shape (3, 8)
pub_us = common.PUB_US
pub_tests = common.PUB_TESTS


def fmt_tests(x, _pos):
    if x == 0:
        return "0"
    if x >= 1e6:
        return f"{x / 1e6:.1f}M"
    return f"{int(round(x / 1e3))}K"


def make_reproduction():
    """Figure 1: Normalized comparison vs published CODDTest Fig. 2 (1x2, shared legend, clean callouts)."""
    fig, axes = plt.subplots(1, 2, figsize=(6.9, 2.75))

    rel_us = us / us[:, [0]]
    rel_tests = tests / tests[:, [0]]
    pub_rel_us = pub_us / pub_us[0]
    pub_rel_tests = pub_tests / pub_tests[0]

    # Panel (a): Time per query relative to depth 1
    ax = axes[0]
    l1, = ax.plot(d, pub_rel_us, color=BLUE, lw=1.8, marker="o", ms=3.8, label="Published (digitized)")
    l2 = ax.fill_between(d, rel_us.min(0), rel_us.max(0), color=ORANGE, alpha=0.18, lw=0, label="3-seed range")
    l3, = ax.plot(d, rel_us.mean(0), color=ORANGE, lw=1.9, marker="s", ms=3.8, label="Reproduced (mean)")
    ax.annotate("10.9× read-off\n(9.91× in text)", xy=(15, pub_rel_us[-1]), xytext=(8.2, 9.6),
                fontsize=7.1, color=BLUE, fontweight="bold",
                arrowprops=dict(arrowstyle="-", color=BLUE, lw=0.7, shrinkA=2, shrinkB=4))
    ax.annotate("5.58× mean (5.48–5.78×)", xy=(15, rel_us.mean(0)[-1]), xytext=(7.2, 1.05),
                fontsize=7.1, color=ORANGE, fontweight="bold",
                bbox=dict(boxstyle="round,pad=0.18", facecolor="white", edgecolor="none", alpha=0.85),
                arrowprops=dict(arrowstyle="-", color=ORANGE, lw=0.7, shrinkA=2, shrinkB=4))
    ax.set_title("(a) Mean time per query (relative to depth 1)", loc="left", fontweight="bold", pad=6)
    ax.set_xlabel("MaxDepth")
    ax.set_ylabel("Relative query time")
    ax.set_xticks(d)
    ax.set_ylim(0, 11.8)

    # Panel (b): Completed tests relative to depth 1
    ax = axes[1]
    ax.plot(d, pub_rel_tests, color=BLUE, lw=1.8, marker="o", ms=3.8)
    ax.fill_between(d, rel_tests.min(0), rel_tests.max(0), color=ORANGE, alpha=0.18, lw=0)
    ax.plot(d, rel_tests.mean(0), color=ORANGE, lw=1.9, marker="s", ms=3.8)
    ax.annotate("−89.4% published\n−88.6% reproduced", xy=(15, rel_tests.mean(0)[-1]), xytext=(1.8, 0.22),
                fontsize=7.1, color="#2D2D2C", fontweight="bold",
                arrowprops=dict(arrowstyle="-", color="#666666", lw=0.7, shrinkA=2, shrinkB=4))
    ax.set_title("(b) Completed tests (relative to depth 1)", loc="left", fontweight="bold", pad=6)
    ax.set_xlabel("MaxDepth")
    ax.set_ylabel("Fraction of depth-1 tests")
    ax.set_xticks(d)
    ax.set_ylim(0, 1.08)

    fig.legend([l1, l3, l2], ["Published (digitized)", "Reproduced (mean)", "3-seed min–max"],
               loc="upper center", ncol=3, frameon=False, fontsize=7.5, bbox_to_anchor=(0.5, 1.02))
    fig.tight_layout(rect=[0, 0, 1, 0.91], w_pad=2.0)
    fig.savefig(HERE / "fig_reproduction.pdf")
    plt.close(fig)


def make_seeds():
    """Figure 3 (Section 6): Absolute per-seed trajectories with shared legend and shaded ribbon."""
    fig, axes = plt.subplots(1, 2, figsize=(6.9, 2.75))

    handles, labels = [], []

    # Panel (a): Completed tests per 40 s
    ax = axes[0]
    band = ax.fill_between(d, tests.min(0), tests.max(0), color=ORANGE, alpha=0.16, lw=0)
    for idx in range(len(tests)):
        ln, = ax.plot(d, tests[idx], color=SEED_COLORS[idx], ls=SEED_STYLES[idx], lw=1.0,
                      marker=SEED_MARKERS[idx], ms=2.8, alpha=0.85)
        handles.append(ln)
        labels.append(f"Seed {idx + 1}")
    mean_ln, = ax.plot(d, tests.mean(0), color=ORANGE, lw=2.0)
    handles.extend([mean_ln, band])
    labels.extend(["3-seed mean", "Min–max band"])

    ax.set_title("(a) Completed checks per 40 s (by seed)", loc="left", fontweight="bold", pad=6)
    ax.set_xlabel("MaxDepth")
    ax.set_ylabel("Completed checks")
    ax.set_xticks(d)
    ax.set_ylim(0, 1.18e6)
    ax.yaxis.set_major_formatter(FuncFormatter(fmt_tests))

    # Panel (b): Mean query latency (µs)
    ax = axes[1]
    ax.fill_between(d, us.min(0), us.max(0), color=ORANGE, alpha=0.16, lw=0)
    for idx in range(len(us)):
        ax.plot(d, us[idx], color=SEED_COLORS[idx], ls=SEED_STYLES[idx], lw=1.0,
                marker=SEED_MARKERS[idx], ms=2.8, alpha=0.85)
    ax.plot(d, us.mean(0), color=ORANGE, lw=2.0)
    ax.annotate("Seed 3 fastest\n(530.1 µs at d=15)", xy=(15, us[2, -1]), xytext=(8.8, 120),
                fontsize=7.0, color=BLUE,
                arrowprops=dict(arrowstyle="-", color=BLUE, lw=0.7, shrinkA=2, shrinkB=4))
    ax.set_title("(b) Mean query latency (by seed)", loc="left", fontweight="bold", pad=6)
    ax.set_xlabel("MaxDepth")
    ax.set_ylabel("Mean time per query (µs)")
    ax.set_xticks(d)
    ax.set_ylim(0, 620)

    fig.legend(handles, labels, loc="upper center", ncol=5, frameon=False, fontsize=7.3,
               columnspacing=1.1, handlelength=1.8, bbox_to_anchor=(0.5, 1.02))
    fig.tight_layout(rect=[0, 0, 1, 0.91], w_pad=2.0)
    fig.savefig(HERE / "fig_seeds.pdf")
    plt.close(fig)


MODELS = {
    "linear":    (lambda x, a, b: a + b * x, [1, 1]),
    "power":     (lambda x, a, b: a * x ** b, [1, 1]),
    "exp":       (lambda x, a, b: a * np.exp(b * x), [1, 0.1]),
    "exp+const": (lambda x, a, b, c: a * np.exp(b * x) + c, [1, 0.1, 0]),
    "quadratic": (lambda x, a, b, c: a + b * x + c * x * x, [1, 1, 0]),
}
MODEL_COLORS = {"exp+const": BLUE, "quadratic": ORANGE, "exp": GREEN, "linear": "#6B7280", "power": "#8C564B"}


def fit_all(y):
    y = np.asarray(y, float)
    s = y[0]
    yn = y / s
    rng = np.random.default_rng(0)
    out = {}
    for name, (f, p0) in MODELS.items():
        def res(p):
            return np.log(np.maximum(f(d, *p), 1e-9)) - np.log(yn)
        best = None
        for t in range(40):
            start = np.array(p0, float) * (1 if t == 0 else rng.lognormal(0, 1, len(p0)) * rng.choice([-1, 1], len(p0)))
            try:
                r = least_squares(res, start, max_nfev=2000)
            except Exception:
                continue
            if best is None or r.cost < best.cost:
                best = r
        p = best.x
        pred = f(d, *p)
        if np.any(pred <= 0):
            continue
        rss = float(np.sum(res(p) ** 2))
        n = len(d)
        k = len(p)
        out[name] = {"aic": float(n * np.log(rss / n) + 2 * k), "pred": pred * s, "f": f, "p": p, "s": s}
    return out


def make_scaling():
    """Figure 4 (Section 8): Candidate scaling fits (2x2 vector PDF, compact parenthetical AICs)."""
    series = [
        ("ours_time_us", us.mean(0), "(a) Reproduced query time", "Mean time per query (µs)"),
        ("pub_time_us", pub_us, "(b) Published query time (digitized)", "Mean time per query (µs)"),
        ("ours_tests", tests.mean(0), "(c) Reproduced completed tests", "Completed tests per 40 s"),
        ("pub_tests", pub_tests, "(d) Published completed tests (digitized)", "Completed tests (billions, 24 h)"),
    ]
    d_smooth = np.linspace(1.0, 15.0, 120)
    fig, axes = plt.subplots(2, 2, figsize=(6.9, 4.65))
    for ax, (key, y, title, ylabel) in zip(axes.flat, series):
        fits = fit_all(y)
        best = sorted(fits.keys(), key=lambda m: fits[m]["aic"])
        ax.semilogy(d, y, "o", color="#2D2D2C", ms=4.0, zorder=5, label="Measured" if "ours" in key else "Digitized")
        for m in best[:3]:
            r = fits[m]
            y_curve = r["f"](d_smooth, *r["p"]) * r["s"]
            ax.semilogy(d_smooth, y_curve, lw=1.5, color=MODEL_COLORS[m], label=f"{m} ({r['aic']:.1f})")
        ax.set_title(title, loc="left", fontweight="bold", pad=5)
        ax.set_xlabel("MaxDepth")
        ax.set_ylabel(ylabel)
        ax.set_xticks(d)
        ax.legend(frameon=False, fontsize=6.9, loc="upper left" if "time" in key else "lower left")
    fig.tight_layout(h_pad=1.6, w_pad=1.8)
    fig.savefig(HERE / "fig_scaling.pdf")
    plt.close(fig)


if __name__ == "__main__":
    make_reproduction()
    make_seeds()
    make_scaling()
    print("Regenerated fig_reproduction.pdf, fig_seeds.pdf, fig_scaling.pdf")
