function Loader({ text = "Loading..." }) {
  return (
    <div
      role="status"
      className="rounded-xl border border-dashed border-gray-300 bg-base-100 py-20 text-center"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent motion-reduce:animate-none"
      />
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
}

export default Loader;
