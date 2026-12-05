import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { formatShortDate, firstName } from "@/lib/format";
import { isTreeRevealed } from "@/lib/seal";
import { store } from "@/lib/store";
import { createTreeAction } from "./actions";

export const metadata = { title: "Your grove" };

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const trees = await store.getTreesByOwner(session.user.id);
  const ornaments = await Promise.all(
    trees.map((tree) => store.getOrnaments(tree.id)),
  );
  const name = firstName(session.user.name ?? "friend");

  return (
    <main className="page dash">
      <header className="dash-head">
        <div>
          <p className="eyebrow">Your grove</p>
          <h1>Hello, {name}.</h1>
          <p className="dash-greeting">
            Plant a tree, then share its link with the people you love.
          </p>
        </div>
      </header>

      <section className="create-card" aria-labelledby="create-title">
        <div>
          <h2 id="create-title">Plant a new tree</h2>
          <p className="card-sub">
            One tree per Christmas works beautifully. You can plant as many as
            you like.
          </p>
        </div>
        <form action={createTreeAction}>
          <div className="field">
            <label htmlFor="tree-title">Name your tree</label>
            <input
              id="tree-title"
              name="title"
              maxLength={60}
              placeholder={`${name}’s Christmas Tree`}
            />
          </div>
          <button className="btn btn-primary" type="submit">
            Plant this tree
          </button>
        </form>
      </section>

      <section aria-labelledby="grove-title">
        <h2 id="grove-title" className="grove-title">
          Your trees
        </h2>

        {trees.length === 0 ? (
          <div className="grove-empty">
            <p>No trees yet. Your first one is only a name away.</p>
          </div>
        ) : (
          <ul className="tree-list">
            {trees.map((tree, index) => {
              const count = ornaments[index].length;
              const revealed = isTreeRevealed(tree.revealAt);

              return (
                <li key={tree.id} className="tree-card">
                  <div>
                    <h3>{tree.title}</h3>
                    <p className="tree-card__meta">
                      Planted {formatShortDate(tree.createdAt)} · {count}{" "}
                      {count === 1 ? "wish" : "wishes"} ·{" "}
                      {revealed
                        ? "open"
                        : `opens ${formatShortDate(tree.revealAt)}`}
                    </p>
                  </div>
                  <Link
                    className="btn btn-ghost btn-small"
                    href={`/tree/${tree.slug}`}
                  >
                    Visit tree
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
