export function GuideContent() {
  return (
    <div className="space-y-10">
      <nav className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="font-semibold">Quick navigation</h2>
        <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <li>
            <a
              className="underline decoration-stone-300 underline-offset-4"
              href="#getting-started"
            >
              1. Getting started
            </a>
          </li>
          <li>
            <a
              className="underline decoration-stone-300 underline-offset-4"
              href="#create-judy"
            >
              2. Create a Judy
            </a>
          </li>
          <li>
            <a
              className="underline decoration-stone-300 underline-offset-4"
              href="#add-adjudicators"
            >
              3. Add adjudicators
            </a>
          </li>
          <li>
            <a
              className="underline decoration-stone-300 underline-offset-4"
              href="#add-teams"
            >
              4. Add teams
            </a>
          </li>
          <li>
            <a
              className="underline decoration-stone-300 underline-offset-4"
              href="#scoring"
            >
              5. Scoring
            </a>
          </li>
          <li>
            <a
              className="underline decoration-stone-300 underline-offset-4"
              href="#view-results"
            >
              6. Results and summary
            </a>
          </li>
        </ol>
      </nav>

      <section id="getting-started" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">1. Getting started</h2>
        <p className="text-stone-600">
          Judy sits behind Cloudflare Access. The first time you open the site,
          Access emails you a one-time PIN. After that, you are signed in as
          that email address. There is no password stored in Judy.
        </p>
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Anyone who can receive a PIN can open the site. They only see
          campaigns they created or were invited to judge.
        </p>
      </section>

      <section id="create-judy" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">2. Create a Judy</h2>
        <p className="text-stone-600">
          A Judy is one adjudication campaign. Creation is five steps: title,
          optional guidelines, scoring categories, adjudicators, and teams.
          Default categories are Identity 35, Specialness 25, UI/UX 20,
          Functionality 15, and Bonus 5. Change them before you create the
          campaign.
        </p>
      </section>

      <section id="add-adjudicators" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">3. Add adjudicators</h2>
        <p className="text-stone-600">
          Invite at least three judges by email. They do not need an account
          ahead of time. When they pass Cloudflare Access with that same email,
          Judy links the invitation and they can score.
        </p>
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
          You are stored on the adjudicator list, and you cannot add your own
          email again. You manage the campaign. You cannot score teams in a Judy
          you created.
        </p>
      </section>

      <section id="add-teams" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">4. Add teams</h2>
        <p className="text-stone-600">
          Add at least one team. Names must be unique. After the Judy exists,
          the creator can add, rename, renumber, or remove teams from the
          results page. Removing a team deletes its scores.
        </p>
      </section>

      <section id="scoring" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">5. Scoring</h2>
        <p className="text-stone-600">
          Invited adjudicators open the scoring sheet, enter a score for each
          category up to that category's maximum, and write a required remark
          for every team. Save each team separately. A locked Judy rejects
          further score changes.
        </p>
      </section>

      <section id="view-results" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">6. Results and summary</h2>
        <p className="text-stone-600">
          Rankings are the average of submitted totals. The creator sees judge
          emails. Other participants see judges as Adj. 1, Adj. 2, and so on.
          The creator can lock or unlock the campaign, export a CSV, manage
          teams, and delete the Judy. The summary page can be downloaded as an
          image.
        </p>
      </section>
    </div>
  )
}
