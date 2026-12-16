import { useCallback, useEffect, useState } from "react";

// Like useState, but remembered in this browser.
export function useStored(key, initial) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      // The server cannot read this browser, so the saved value can only be set after the page loads.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved !== null) setValue(saved);
    } catch {}
  }, [key]);
  const save = useCallback(
    (next) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
    },
    [key],
  );
  return [value, save];
}
