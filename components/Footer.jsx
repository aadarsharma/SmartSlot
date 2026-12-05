export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:justify-between">
        <p>SmartSlot, a student prototype for flexible parcel delivery. Not affiliated with India Post.</p>
        <a className="font-medium hover:text-brand-700" href="https://github.com/aadarsharma/SmartSlot">GitHub</a>
      </div>
    </footer>
  );
}
