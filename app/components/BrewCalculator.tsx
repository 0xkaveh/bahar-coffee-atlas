"use client";

import { useMemo, useState } from "react";

export default function BrewCalculator() {
  const [coffee, setCoffee] = useState(15);
  const [ratio, setRatio] = useState(16);
  const water = useMemo(() => Math.max(0, coffee * ratio), [coffee, ratio]);

  return (
    <section className="calculator" aria-labelledby="calculator-title">
      <div className="calculator-copy">
        <span className="eyebrow">ابزار سریع</span>
        <h2 id="calculator-title">نسبت دم‌آوریت را حساب کن</h2>
        <p>مقدار قهوه و نسبت را وارد کن؛ میزان آب همان لحظه محاسبه می‌شود.</p>
      </div>
      <div className="calculator-fields">
        <label>
          <span>قهوه</span>
          <span className="input-shell">
            <input type="number" min="1" max="100" value={coffee} onChange={(event) => setCoffee(Number(event.target.value))} inputMode="decimal" />
            <span aria-hidden="true">گرم</span>
          </span>
        </label>
        <label>
          <span>نسبت آب به قهوه</span>
          <span className="input-shell ltr-value">
            <span aria-hidden="true">1 :</span>
            <input type="number" min="5" max="25" value={ratio} onChange={(event) => setRatio(Number(event.target.value))} inputMode="decimal" />
          </span>
        </label>
        <output className="water-result" aria-live="polite">
          <span>آب موردنیاز</span>
          <strong><bdi>{water.toLocaleString("fa-IR")}</bdi> گرم</strong>
        </output>
      </div>
    </section>
  );
}
