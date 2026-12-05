import Link from "next/link";

export default function Footer() {
  return (
    <footer className="print:hidden border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>SmartSlot is a student prototype for flexible parcel delivery. Not affiliated with India Post.</p>
        <p className="flex gap-4">
          <Link href="/booking" className="underline underline-offset-4">Send a parcel</Link>
          <Link href="/ops" className="underline underline-offset-4">Operations</Link>
          <a href="https://github.com/aadarsharma/SmartSlot" className="underline underline-offset-4">GitHub</a>
        </p>
      </div>
    </footer>
  );
}
