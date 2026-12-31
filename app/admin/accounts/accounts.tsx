"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import { personas } from "@/lib/data";
import { blockAccount } from "@/lib/story/actions";
import { accounts, type Account, type AccountRole } from "@/lib/story/people";
import { useStory } from "@/lib/story/store";
import { count } from "@/lib/text/numbers";

const roles: Record<AccountRole, string> = { student: "Student", guardian: "Guardian", teacher: "Teacher", office: "Office" };
const PAGE = 20;
const own = personas.find((p) => p.id === "admin")?.username;

export function Accounts() {
  const all = accounts(useStory());
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const words = search.trim().toLowerCase();
  const rows = all.filter((a) => (role === "all" || a.role === role) && `${a.name} ${a.username} ${a.detail}`.toLowerCase().includes(words));
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 tablet:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] laptop:max-w-200">
        <TextField label="Search by name, class or username" value={search} onChange={(text) => { setSearch(text); setShown(PAGE); }} />
        <SelectField label="Role" value={role} onChange={(value) => { setRole(value); setShown(PAGE); }}>
          <option value="all">All roles</option>
          {Object.entries(roles).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </SelectField>
      </div>
      <section aria-labelledby="found">
        <h2 id="found" aria-live="polite" className="mb-2 text-lg">{count(rows.length, "account")}</h2>
        <ul className={rows.length > 0 ? "divide-y border-y bg-paper" : ""}>
          {rows.slice(0, shown).map((account) => <Row key={account.username} account={account} />)}
        </ul>
        {rows.length === 0 && <p>No account matches. Try a part of the name.</p>}
        {rows.length > shown && <Button className="mt-3" onClick={() => setShown(shown + PAGE)}>Show more</Button>}
      </section>
    </div>
  );
}

const states = { active: "", blocked: "Blocked", noConsent: "The guardian has not agreed" };
function Row({ account }: { account: Account }) {
  const { username, name, role, detail, state } = account;
  const blocked = state === "blocked";
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-3 leading-snug">
      <p className="min-w-0 flex-1 basis-60">
        <span className="font-medium">{name}</span>
        <span className="block text-ink-2">{roles[role]}, {detail}. Username {username}</span>
        {states[state] && <span className="block font-medium text-red">{states[state]}</span>}
      </p>
      {username !== own && (
        <div className="flex flex-wrap gap-2">
          {!blocked && <Button aria-label={`Send a new password link to ${name}`} onClick={() => toast(`Password link sent to ${role === "student" ? `the guardian of ${name}` : name}`)}>New password</Button>}
          <Button aria-label={`${blocked ? "Unblock" : "Block"} ${name}`} onClick={() => { blockAccount(username, !blocked); toast(`${name} is ${blocked ? "active again" : "blocked"}`); }}>{blocked ? "Unblock" : "Block"}</Button>
        </div>
      )}
    </li>
  );
}
