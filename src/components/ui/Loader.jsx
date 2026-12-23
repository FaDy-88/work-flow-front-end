const skeleton = "rounded bg-gray-200 animate-pulse";
const card = "rounded-2xl border border-gray-200 bg-base-100 p-5 shadow-sm";

function Loader({ text = "Loading..." }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">{text}</span>

      <div>
        <div className={`mb-2 h-7 w-48 ${skeleton}`} />
        <div className={`h-4 w-72 max-w-full ${skeleton}`} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`${card} flex flex-col gap-2`}>
            <div className={`h-4 w-32 ${skeleton}`} />
            <div className={`h-7 w-12 ${skeleton}`} />
            <div className={`h-4 w-36 max-w-full ${skeleton}`} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {["xl:col-span-2", ""].map((span) => (
          <div key={span} className={`${card} ${span}`}>
            <div className={`mb-2 h-5 w-40 ${skeleton}`} />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 py-3">
                <div className={`h-10 w-10 shrink-0 rounded-full ${skeleton}`} />
                <div className="flex-1 space-y-2">
                  <div className={`h-4 w-3/4 ${skeleton}`} />
                  <div className={`h-3 w-24 ${skeleton}`} />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Loader;
