import Link from "next/link";
import { FaArrowRight, FaCheck } from "react-icons/fa";
import { DELIVERY_SLOTS } from "@/lib/timeSlots";

const STEPS = [
  ["Book", "Pin both addresses on the map, then pick a delivery date and a window with places free."],
  ["Share", "Send the tracking link by email, SMS or QR code. Nobody needs an account."],
  ["Follow", "The tracking page refreshes itself and shows the route and every update."],
  ["Adjust", "Plans changed? Move the date or window, leave instructions, or cancel."],
];

const PRINCIPLES = [
  ["No account needed", "A tracking number is all it takes to follow a parcel."],
  ["Keyboard friendly", "Press ⌘K or Ctrl+K anywhere to jump to a page or a parcel."],
  ["Light or dark", "Follows your system setting, or switch it from the top bar."],
  ["Private by default", "Phone numbers and email addresses never appear on tracking pages."],
];

function SampleCard() {
  return (
    <div className="card animate-rise shadow-float [animation-delay:150ms]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Sample parcel</p>
        <span className="rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300">In transit</span>
      </div>
      <p className="mt-4 text-xl font-bold tracking-tight text-ink">Pune → Kothrud</p>
      <div className="mt-4 flex gap-1.5" aria-hidden>
        {[1, 1, 1, 1, 0, 0, 0].map((done, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${done ? "bg-brand-500" : "bg-line"}`} />)}
      </div>
      <ul className="mt-5 grid gap-2">
        {DELIVERY_SLOTS.map((slot, i) => (
          <li key={slot} className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm ${i === 2 ? "bg-tint font-semibold text-accent ring-1 ring-accent/40" : "bg-soft text-body"}`}>
            {slot}
            {i === 2 && <FaCheck aria-label="selected" />}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className="grid items-center gap-12 py-16 md:grid-cols-[1.15fr_1fr] md:py-24">
        <div className="animate-rise">
          <h1 className="text-4xl font-bold leading-[1.05] tracking-tighter sm:text-6xl">
            Parcels shouldn&apos;t arrive to an empty house.
            <span className="mt-2 block text-accent">Pick the window.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted">
            SmartSlot lets you choose a two-hour delivery window when you book, and change it when your day does.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/booking" className="btn-primary !px-7 !py-3.5 !text-base">Send a parcel</Link>
            <Link href="/tracking" className="btn-secondary !px-7 !py-3.5 !text-base">Track a parcel</Link>
          </div>
          <p className="mt-5 text-sm text-muted">Already booked? <Link href="/manage" className="link">See your deliveries</Link></p>
        </div>
        <SampleCard />
      </section>

      <section className="py-16 text-center">
        <h2 className="headline">A missed delivery costs everyone.<br />A chosen one doesn&apos;t.</h2>
        <div className="mt-12 grid items-center gap-4 text-left md:grid-cols-[1fr_auto_1fr]">
          <div className="panel">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Fixed delivery hours</p>
            <p className="mt-4 text-2xl font-bold tracking-tight text-muted">Sometime, 10 AM – 5 PM</p>
            <p className="mt-3 text-sm">Nobody home, a failed attempt, and another trip tomorrow.</p>
          </div>
          <FaArrowRight className="mx-auto rotate-90 text-muted md:rotate-0" aria-hidden />
          <div className="card shadow-float">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">With SmartSlot</p>
            <p className="mt-4 text-2xl font-bold tracking-tight text-ink">Between 2 PM and 4 PM</p>
            <p className="mt-3 text-sm">A window the recipient picked, and can still change.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-10 py-16 md:grid-cols-2">
        <h2 className="headline md:sticky md:top-28 md:self-start">From booking<br />to doorstep.</h2>
        <ol className="divide-y divide-line border-y border-line">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-6 py-7">
              <span className="text-xl font-bold text-accent">{i + 1}</span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="py-16">
        <h2 className="headline">Built to stay<br />out of your way.</h2>
        <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {PRINCIPLES.map(([title, text]) => (
            <div key={title}>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line py-20 text-center">
        <h2 className="headline">Deliver on their time.</h2>
        <p className="mt-3 text-muted">Booking takes a couple of minutes.</p>
        <Link href="/booking" className="btn-primary mt-8 !px-7 !py-3.5 !text-base">Send a parcel</Link>
      </section>
    </div>
  );
}
