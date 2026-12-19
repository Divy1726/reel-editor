import React from "react";
import { activeProfile, original } from "./learning";

export function ProfileSelect({ studio, label, disabled, onSelect, onNew }) {
  const active = activeProfile(studio);
  const profiles = [original, ...studio.profiles];
  return (
    <select
      aria-label={label}
      title={active.name}
      disabled={disabled}
      value={active.id}
      onChange={(e) => {
        const id = e.target.value;
        if (id === "new") return onNew();
        onSelect(profiles.find((profile) => profile.id === id));
      }}
    >
      {profiles.map((profile) => (
        <option key={profile.id} value={profile.id}>
          {profile.name}
        </option>
      ))}
      <option value="new">+ New profile</option>
    </select>
  );
}
