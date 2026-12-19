const skeleton = "rounded-xl bg-gray-200 animate-pulse";

function LatestAnnouncements({ announcements = [], loading = false }) {
  return (
    <section className="min-w-0 rounded-2xl border border-gray-200 bg-base-100 p-4 shadow-sm sm:p-5">
      <h2 className="text-lg font-bold text-gray-900">Latest announcements</h2>

      <ul className="mt-3 flex flex-col gap-2">
        {loading &&
          [1, 2, 3].map((item) => (
            <li key={item} className={`h-14 ${skeleton}`} />
          ))}

        {!loading &&
          announcements.map((item) => (
            <li key={item.id} className="rounded-xl bg-brand-soft px-3 py-2.5">
              <p className="text-sm font-medium text-gray-900">
                {item.announce}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">{item.time}</p>
            </li>
          ))}

        {!loading && announcements.length === 0 && (
          <li className="py-6 text-center text-sm text-gray-500">
            No announcements yet.
          </li>
        )}
      </ul>
    </section>
  );
}

export default LatestAnnouncements;
