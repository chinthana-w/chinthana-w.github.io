import trends from "@/data/trends.json";

export default function Following() {
  return (
    <section id="following" className="py-24 px-6" aria-labelledby="following-heading">
      <div className="max-w-5xl mx-auto">
        <h2 id="following-heading" className="text-3xl font-bold text-[#1d1d1f] mb-2">
          <span className="text-[#0071e3] font-mono text-xl mr-3">04.</span>
          What I&apos;m Following
        </h2>
        <div className="w-64 h-0.5 bg-[#d2d2d7] mb-4" />
        <p className="text-[#6e6e73] text-sm font-mono mb-3">
          Last updated: {trends.lastUpdated}
        </p>
        <p className="text-[#1a1a1a] leading-relaxed max-w-3xl mb-12">
          Topics I am reading and exploring. This is not a list of skills, and it is not work I have shipped.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          {trends.items.map((item) => (
            <article
              key={item.title}
              className="bg-white border border-[#d2d2d7] rounded-xl p-6 shadow-sm hover:border-[#0071e3]/40 transition-colors duration-300 flex flex-col"
            >
              <h3 className="text-[#1d1d1f] font-bold text-lg mb-3">{item.title}</h3>
              <p className="text-[#1a1a1a] text-sm leading-relaxed flex-1">{item.body}</p>
              {item.sourceUrl ? (
                <p className="mt-4">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-[#0071e3] hover:underline"
                  >
                    {item.sourceLabel || item.sourceUrl}
                  </a>
                </p>
              ) : item.sourceLabel ? (
                <p className="mt-4 text-xs font-mono text-[#6e6e73]">{item.sourceLabel}</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
