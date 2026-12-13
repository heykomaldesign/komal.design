import Image from "next/image";
import Link from "next/link";
import { Em, Lines, Pill, Wordmark } from "./ui";
import HeatWave from "./HeatWave";

function FooterLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  const inner = (
    <span className="relative block h-[1.4em] overflow-hidden leading-[1.4]">
      <span className="flex flex-col transition-transform duration-[450ms] ease-[cubic-bezier(0.65,0,0.35,1)] [@media(hover:hover)]:group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2">
        <span className="block h-[1.4em] whitespace-nowrap">{children}</span>
        <span className="block h-[1.4em] whitespace-nowrap text-accent" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
  const cls =
    "group inline-block transition-colors duration-300 [@media(hover:hover)]:hover:text-accent focus-visible:text-accent";

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export default function Footer({
  showCta = true,
  cta,
  secondaryCta,
}: {
  showCta?: boolean;
  /** Custom pre-footer CTA. With no `description`, the paragraph is omitted. */
  cta?: { emphasis: string; description?: string; label?: string };
  /** Optional outline button shown next to the main CTA (e.g. "Explore work"). */
  secondaryCta?: { label: string; href: string };
}) {
  const emphasis = cta ? cta.emphasis : "Let's make sure the world sees it.";
  const description = cta
    ? cta.description
    : "Have an idea, a business to build, or a digital experience that needs a fresh\nperspective? Let's make something meaningful together.";
  const label = cta?.label ?? "Let's Talk";
  return (
    <>
      {/* Pre-footer CTA */}
      {showCta && (
        <section className="px-5 pb-[86px] pt-12 text-center tablet:pb-[calc(136px_+_(var(--t-h1-lh)_-_0.7*var(--t-h1-size))/2)] tablet:pt-20">
          <p className="mx-auto t-h1 font-semibold max-tablet:!text-[26px] max-tablet:!leading-[1.15] max-tablet:[text-wrap:balance]">
            You’re building something great.{" "}
            <br className="max-tablet:hidden" />
            <Em>{emphasis}</Em>
          </p>
          {description && (
            <p className="t-body mx-auto mt-5 max-w-[560px] text-black/65 min-[1024px]:max-w-none">
              <Lines text={description} />
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Pill href="/contact">{label}</Pill>
            {secondaryCta && (
              <Pill href={secondaryCta.href} variant="outline">
                {secondaryCta.label}
              </Pill>
            )}
          </div>
        </section>
      )}

      <footer id="contact" className="px-5 pb-5">
        {/* Figma frame: 1384px wide. Columns start at 921px / 1155px
            (66.5% / 83.5%), so the grid is 888 : 234 : 196 inside 33px padding. */}
        <div data-dark-section className="relative isolate overflow-hidden rounded-[14px] bg-black px-6 pb-5 pt-6 text-white tablet:px-[clamp(24px,2.4vw,56px)] tablet:pb-[clamp(20px,2.7vw,64px)] tablet:pt-[clamp(28px,3.8vw,88px)]">
          {/* Heatwave smoke: sits behind everything, fades out towards the top */}
          <HeatWave
            className="absolute inset-x-0 bottom-0 -z-10 h-[62%] [mask-image:linear-gradient(to_bottom,transparent,#000_45%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_45%)]"
          />
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 tablet:max-laptop:grid-cols-2 laptop:grid-cols-[minmax(0,1.65fr)_minmax(0,0.55fr)_minmax(0,0.55fr)_auto] laptop:gap-x-[clamp(24px,3.5vw,64px)] tablet:gap-y-[clamp(32px,6vw,140px)]">
            {/* Row 1: heading + email, then link columns + now playing */}
            <div className="col-span-2 tablet:max-laptop:col-span-2 laptop:col-span-1">
              {/* Same "K" logo as the header (box and letter keep the header's proportions) */}
              <span
                aria-hidden="true"
                className="flex h-[24px] w-[24px] items-center justify-center rounded-[20%] bg-[#1c1d21] text-[14px] font-medium leading-none text-accent tablet:h-[clamp(28px,2.75vw,64px)] tablet:w-[clamp(28px,2.75vw,64px)] tablet:text-[clamp(16px,1.57vw,36px)]"
              >
                K
              </span>
              <p className="t-h3 mt-3 font-medium tablet:mt-[clamp(16px,1.9vw,44px)]">
                Have an idea <Em className="text-accent">worth</Em>{" "}
                building?
              </p>
              <p className="t-body mt-3 tablet:mt-[clamp(10px,1vw,24px)]">
                Send a message-{" "}
                <a
                  href="mailto:hey.komaldesign@gmail.com"
                  className="relative inline-block pb-[2px] text-accent after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-[350ms] after:ease-[cubic-bezier(0.65,0,0.35,1)] [@media(hover:hover)]:hover:after:scale-x-100 focus-visible:after:scale-x-100"
                >
                  hey.komaldesign@gmail.com
                </a>
              </p>
            </div>

            <ul className="t-body flex flex-col gap-[4px] tablet:max-laptop:pt-0 laptop:pt-[clamp(32px,4.6vw,108px)]">
              <li><FooterLink href="/work">Work</FooterLink></li>
              <li><FooterLink href="/about">About us</FooterLink></li>
              <li><FooterLink href="/contact">Contact</FooterLink></li>
            </ul>

            <ul className="t-body flex flex-col gap-[4px] tablet:max-laptop:pt-0 laptop:pt-[clamp(32px,4.6vw,108px)]">
              <li><FooterLink href="https://www.instagram.com/thedezignship/?hl=en" external>Instagram</FooterLink></li>
              <li><FooterLink href="https://www.linkedin.com/in/rukhsar-begum-417a3324a/" external>LinkedIn</FooterLink></li>
            </ul>

            {/* Now playing: sits in the 4th column on laptop+ where Terms & Privacy used to be */}
            <div className="col-span-2 flex items-center gap-[18px] tablet:max-laptop:col-span-2 tablet:gap-[clamp(14px,1.1vw,26px)] laptop:col-span-1 laptop:pt-[clamp(32px,4.6vw,108px)]">
              <Image
                src="/images/now-playing.jpg"
                alt="Beauty and the beat cover art"
                width={98}
                height={132}
                className="h-[132px] w-[98px] shrink-0 object-cover tablet:h-[clamp(96px,8.9vw,208px)] tablet:w-[clamp(71px,6.6vw,154px)]"
              />
              <div className="min-w-0">
                <p className="flex items-center gap-[6px] text-[13px] tablet:text-[clamp(13px,0.95vw,22px)]">
                  <svg viewBox="0 0 10 10" className="h-[10px] w-[10px] tablet:h-[clamp(10px,0.65vw,15px)] tablet:w-[clamp(10px,0.65vw,15px)]" aria-hidden="true">
                    <rect x="0" y="0" width="2.4" height="10" fill="#f0542d" className="eq-bar eq-bar--1" />
                    <rect x="3.8" y="0" width="2.4" height="10" fill="#f0542d" className="eq-bar eq-bar--2" />
                    <rect x="7.6" y="0" width="2.4" height="10" fill="#f0542d" className="eq-bar eq-bar--3" />
                  </svg>
                  Now playing
                </p>
                <p className="mt-3 text-[18px] tablet:mt-[clamp(10px,1vw,24px)] tablet:text-[clamp(16px,1.25vw,29px)]">Beauty and the beat</p>
                <p className="mt-1 text-[13px] tablet:text-[clamp(13px,0.95vw,22px)]">Justin bieber ft. Nicki Minaj</p>
              </div>
            </div>
          </div>

          <Wordmark
            className="mt-10 text-white tablet:mt-[clamp(40px,6.5vw,150px)] laptop:mt-[clamp(170px,19vw,430px)]"
            dotClassName="bg-accent"
          />
        </div>
      </footer>
    </>
  );
}
