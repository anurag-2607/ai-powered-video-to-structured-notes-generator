export default function NotesContent({ notes }) {
  if (!notes) return null;
  return <article className="space-y-6">
    <section>
      <h2 className="text-2xl font-bold text-slate-900">{notes.title}</h2>
      <h3 className="mt-4 font-semibold text-slate-800">Summary</h3>
      <p className="mt-1 leading-7 text-slate-600">{notes.summary}</p>
    </section>
    {notes.sections?.map((section, index) => <section key={`${section.heading}-${index}`} className="border-t border-slate-200 pt-5">
      <h3 className="text-lg font-semibold text-slate-900">{section.heading}</h3>
      <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-600">{section.content}</p>
      {!!section.keyPoints?.length && <div className="mt-3 rounded-xl bg-indigo-50 p-4">
        <h4 className="font-semibold text-indigo-900">Key points</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-indigo-950">
          {section.keyPoints.map((point, i) => <li key={i}>{point}</li>)}
        </ul>
      </div>}
    </section>)}
    {!!notes.importantTerms?.length && <section className="border-t border-slate-200 pt-5">
      <h3 className="text-lg font-semibold">Important terms</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {notes.importantTerms.map((item, i) => <div key={i} className="rounded-xl bg-slate-50 p-4">
          <h4 className="font-semibold">{item.term}</h4><p className="mt-1 text-sm leading-6 text-slate-600">{item.definition}</p>
        </div>)}
      </div>
    </section>}
    <section className="border-t border-slate-200 pt-5">
      <h3 className="text-lg font-semibold">Conclusion</h3>
      <p className="mt-2 leading-7 text-slate-600">{notes.conclusion}</p>
    </section>
  </article>;
}
