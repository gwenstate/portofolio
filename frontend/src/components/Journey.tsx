import { useApi } from "../api";

type Entry = { period: string; title: string; place: string; description: string };

export function Journey() {
  const entries = useApi<Entry[]>("/api/experience").data;
  if (!entries?.length) return null;
  return (
    <section id="perjalanan">
      <h2>Perjalanan</h2>
      <div className="journey">
        {entries.map((entry) => (
          <div key={entry.period + entry.title}>
            <span>{entry.period}</span>
            <h3>{entry.title}</h3>
            <p>{entry.place}. {entry.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
