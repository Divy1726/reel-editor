import React, { useRef } from "react";
import { Upload } from "lucide-react";

export function UploadFile({ title, accept, onFile, busy }) {
  const el = useRef();
  return (
    <>
      <button type="button" disabled={busy} onClick={() => el.current.click()}>
        <Upload size={15} />
        {title}
      </button>
      <input
        hidden
        ref={el}
        type="file"
        accept={accept}
        aria-label={title}
        onChange={(e) => {
          const f = e.target.files[0];
          e.target.value = "";
          if (f) onFile(f);
        }}
      />
    </>
  );
}

export function menu(label, value, list, change, onFocus) {
  return (
    <label>
      {label}
      <select
        aria-label={label}
        onFocus={onFocus}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {list.map((o) => (
          <option key={o.id ?? o} value={o.id ?? o}>
            {o.name ?? o}
          </option>
        ))}
      </select>
    </label>
  );
}
