import Image from "next/image";
import Link from "next/link";
import { FaBoxOpen, FaCalendarCheck, FaRoute, FaShareAlt } from "react-icons/fa";
import { DELIVERY_SLOTS } from "@/lib/timeSlots";

const STEPS = [
  { icon: FaBoxOpen, title: "Book a parcel", text: "Add sender, recipient and addresses, then pin both locations on the map." },
  { icon: FaCalendarCheck, title: "Pick a slot", text: "Choose a pickup time and the two-hour window that suits the delivery." },
  { icon: FaShareAlt, title: "Share the link", text: "Send the tracking link to the recipient by SMS or email." },
  { icon: FaRoute, title: "Track or reschedule", text: "Follow updates and move the delivery slot before it goes out for delivery." },
];

export default function Home() {
  return (
    <>
      <section className="bg-white">
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
          <div>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Parcels that arrive <span className="text-brand-600">when you&apos;re home</span>
            </h1>
            <p className="mt-4 text-slate-600">
              Choose a delivery window when you book, and change it if your plans do. Fewer missed
              deliveries for recipients and delivery staff.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/booking" className="btn-primary">Send a parcel</Link>
              <Link href="/tracking" className="btn-secondary">Track a parcel</Link>
            </div>
          </div>
          <Image src="/images/hero.svg" alt="A delivery van on its way to a scheduled drop-off" width={560} height={420} className="h-auto w-full" priority />
        </div>
      </section>

      <section className="page">
        <h2 className="text-2xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-lg text-brand-600">
                <Icon aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold">{index + 1}. {title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ol>

        <div className="card mt-8">
          <h2 className="text-lg font-semibold">Delivery windows</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {DELIVERY_SLOTS.map((slot) => (
              <li key={slot} className="rounded-full bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700">{slot}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-slate-600">
            Already booked? <Link href="/manage" className="font-semibold text-brand-700 hover:underline">See your deliveries and their latest updates</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
