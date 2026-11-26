import { Bus, Car, ExternalLink, MapPin, Plane } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

const DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=4800+N+Sabino+Canyon+Rd,+Tucson,+AZ';

const TRANSPORT_OPTIONS = [
  {
    index: '01',
    icon: Car,
    title: 'On-Site Valet & Parking',
    subtitle: 'Complimentary Valet · North Courtyard Gate',
    description:
      'Attendants greet arriving guests starting at 1:15 PM MST at the North Courtyard Gate. Shaded self-parking and accessible ADA spaces sit steps from the limestone entrance through 10:45 PM.',
    detailLabel: 'Overnight vehicles',
    detailValue: 'Permitted until 10:00 AM Sunday',
  },
  {
    index: '02',
    icon: Bus,
    title: 'Wedding Guest Shuttles',
    subtitle: 'Round-Trip Coach · Partner Hotels',
    description:
      'Private coaches depart Loews Ventana Canyon at 1:00 PM and Hacienda del Sol at 1:10 PM. Continuous return shuttles run every 30 minutes from 8:30 PM until the final 10:45 PM departure.',
    detailLabel: 'Boarding window',
    detailValue: '1:00 PM & 1:10 PM sharp',
  },
  {
    index: '03',
    icon: Plane,
    title: 'Rideshare & Airport Transit',
    subtitle: 'Uber, Lyft & Tucson International (TUS)',
    description:
      'Dedicated rideshare drop-off and evening pickup are staged at the North Courtyard Turnaround. Opal Retreat is 25 minutes from downtown Tucson and 35 minutes northeast of TUS Airport.',
    detailLabel: 'Turnaround pin',
    detailValue: 'North Courtyard Gate · Sabino Canyon',
  },
];

const ARRIVAL_NOTES = [
  {
    label: 'Arrival Window',
    value: '1:15 PM – 1:45 PM MST',
    note: 'Processional begins promptly at 2:00 PM',
  },
  {
    label: 'Venue Address',
    value: '4800 N Sabino Canyon Rd',
    note: 'Tucson, Arizona 85750',
  },
  {
    label: 'Accessibility',
    value: 'Step-Free Courtyard Paths',
    note: 'Golf cart escort available from valet',
  },
  {
    label: 'Transit Desk',
    value: 'concierge@opalretreat.com',
    note: 'Group shuttle & mobility assistance',
  },
];

export function GettingThereSection() {
  return (
    <section
      id="getting-there"
      className="bg-white border-t border-[#DCE4EC]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <ScrollReveal direction="left" distance={36} blur={4}>
            <p className="text-xs font-medium text-[#53667A]">
              Travel, Parking &amp; Local Transit
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl text-[#1A2B3C] text-balance">
              Getting There
            </h2>
            <p className="mt-2 text-[15px] text-[#425569] max-w-2xl">
              Whether arriving by car, complimentary hotel shuttle, or rideshare, here is everything you need for a smooth arrival at Opal Retreat.
            </p>
          </ScrollReveal>

          <ScrollReveal
            direction="right"
            delay={0.08}
            distance={32}
            blur={4}
            className="flex flex-wrap items-center gap-3 self-start lg:self-auto"
          >
            <a
              href="#ceremony"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#DCE4EC] bg-[#F8FAFC] hover:bg-[#EEF3F7] text-xs font-medium text-[#1A2B3C] transition-colors whitespace-nowrap shrink-0"
            >
              <MapPin className="w-3.5 h-3.5 text-[#5B7A96]" />
              <span>View Venue Map</span>
            </a>

            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#23374B] text-white hover:bg-[#1A2B3C] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </ScrollReveal>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {TRANSPORT_OPTIONS.map((option, idx) => {
            const Icon = option.icon;
            const dir = idx === 0 ? 'left' : idx === 2 ? 'right' : 'up';

            return (
              <ScrollReveal
                key={option.index}
                direction={dir}
                delay={0.06 * idx}
                distance={30}
                blur={4}
                className="flex"
              >
                <article className="flex-1 flex flex-col justify-between rounded-2xl border border-[#DCE4EC] bg-[#F8FAFC] p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#DCE4EC] bg-white text-[#23374B]">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="font-mono text-xs text-[#5B7A96] tabular-nums">
                        {option.index}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-2xl text-[#1A2B3C]">
                      {option.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#53667A]">
                      {option.subtitle}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#425569]">
                      {option.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#DCE4EC] flex items-baseline justify-between gap-3 text-xs">
                    <span className="text-[#53667A]">{option.detailLabel}</span>
                    <span className="font-medium text-[#1A2B3C] text-right">
                      {option.detailValue}
                    </span>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal direction="up" delay={0.06} distance={24}>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 rounded-2xl border border-[#DCE4EC] bg-white p-5 sm:p-6">
            {ARRIVAL_NOTES.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-xs font-medium text-[#53667A]">{item.label}</p>
                <p className="text-sm font-semibold text-[#1A2B3C] tabular-nums">
                  {item.value}
                </p>
                <p className="text-xs text-[#53667A]">{item.note}</p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
