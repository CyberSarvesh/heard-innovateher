// Numbers here are taken from the cited sources. Do not change a number without checking the source.
export const FACTS = [
  { big: "1 in 10", text: "women of reproductive age are estimated to live with endometriosis, and long delays in diagnosis are common.", src: "World Health Organization, Endometriosis fact sheet", href: "https://www.who.int/news-room/fact-sheets/detail/endometriosis" },
  { big: "6.7 years", text: "was the average delay between first symptoms and a surgical diagnosis of endometriosis in a multi-country study, mostly spent in primary care.", src: "Nnoaham et al., Fertility and Sterility, as cited in a 2011 World Congress of Endometriosis report", href: "https://pubmed.ncbi.nlm.nih.gov/23427182/" },
  { big: "Less pain relief", text: "Women report more severe, more frequent and longer-lasting pain than men, yet are treated for pain less aggressively.", src: "Hoffmann & Tarzian, J Law Med Ethics, 2001", href: "https://digitalcommons.law.umaryland.edu/fac_pubs/145/" },
] as const;

export default function WhyItMatters() {
  return (
    <section aria-labelledby="why" className="relative mt-12">
      <h2 id="why" className="text-3xl md:text-4xl">Why this matters</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {FACTS.map((f) => (
          <figure key={f.big} className="card p-6">
            <p className="num font-display text-4xl text-primary">{f.big}</p>
            <blockquote className="mt-2 text-[15px]">{f.text}</blockquote>
            <figcaption className="mt-3 text-xs text-muted"><a className="underline" href={f.href} target="_blank" rel="noreferrer">{f.src}</a></figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Heard does not diagnose any condition. It helps you bring clear facts to the person who can.</p>
    </section>
  );
}
