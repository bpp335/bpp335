import { useCallback, useEffect, useState } from "react";

/** โหลดข้อมูลแบบ async พร้อมสถานะ loading/error และฟังก์ชัน reload */
export function useData(loader, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [tick, setTick] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.resolve()
      .then(run)
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((error) => { console.error(error); alive && setState({ data: null, error, loading: false }); });
    return () => { alive = false; };
  }, [run, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
