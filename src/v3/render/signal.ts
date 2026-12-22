import { esc, type Content } from "./esc";

const DAY_NAMES: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

type Day = Content["signal"]["days"][number];

/** The readout line for one day, shared with chart.ts so the two never drift apart. */
export function readoutText(d: Day): string {
  return `${d.day} · ${d.minutes.toFixed(1)} min average delay`;
}

/** The flight-delay story that opens Selected work: a zero-baseline chart you can pick days on. */
export function renderFlight(c: Content): string {
  const s = c.signal;
  const story = c.projects.find((p) => p.story);
  const bars = s.days
    .map((d, i) => {
      const cls = ["bar-col", i === s.worstIndex ? "worst on" : "", i === s.bestIndex ? "best" : ""].join(" ").trim();
      const label = `${DAY_NAMES[d.day] ?? d.day}, ${d.minutes.toFixed(1)} minutes average delay`;
      return `<button type="button" class="${cls}" data-i="${i}" data-readout="${esc(readoutText(d))}" aria-label="${esc(label)}" style="--h:${(d.minutes / s.axisMax) * 100}%;--i:${i}"><span class="v" aria-hidden="true">${d.minutes.toFixed(1)}</span><i aria-hidden="true"></i><b aria-hidden="true">${esc(d.day)}</b></button>`;
    })
    .join("");
  return `<div class="flight" id="signal">
    <div class="signal-text">
      <span class="kicker">featured · the signal</span>
      ${story ? `<h3>${esc(story.title)}</h3>` : ""}
      <p class="big"><span class="fig" id="flights" data-to="${s.totalFlights}">${s.totalFlights.toLocaleString("en-US")}</span> flights</p>
      <p>${esc(s.lines.lead)}</p>
      <p>${esc(s.lines.axis)}</p>
      <p>${esc(s.lines.worst)}</p>
      <p class="finding">${esc(s.lines.best)}</p>
      <p class="method">${esc(s.method)}</p>
      <a class="btn btn-ghost btn-sm" href="${esc(s.notebook)}" target="_blank" rel="noopener">View the notebook ↗</a>
    </div>
    <figure class="chart-wrap">
      <div class="chart">
        <div class="axis" aria-hidden="true"><span>${s.axisMax} min</span><span>0</span></div>
        <div class="bars" role="group" aria-label="${esc(s.lines.axis)} Pick a day.">${bars}</div>
      </div>
      <p class="readout" id="readout" aria-live="polite">${esc(readoutText(s.days[s.worstIndex]))}</p>
    </figure>
  </div>`;
}
