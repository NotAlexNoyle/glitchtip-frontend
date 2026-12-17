import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from "@angular/core";
import { MatIcon } from "@angular/material/icon";
import {
  ProductTourComponent,
  TourHover,
} from "../product-tour/product-tour.component";
import { SHOT_HOVER } from "../product-tour/product-shots";

interface Feature {
  id: string;
  // Short tab label; the heading carries the benefit.
  title: string;
  heading: string;
  body: string;
  points: string[];
  // Stills in assets/home/product; a detail makes it a list-to-detail tour.
  list: string;
  detail?: string;
  hover?: TourHover;
  pan?: number;
  alt: string;
}

@Component({
  selector: "mkt-feature-switcher",
  imports: [MatIcon, ProductTourComponent],
  templateUrl: "./feature-switcher.component.html",
  host: {
    "[class.in-view]": "inView()",
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./feature-switcher.component.scss",
})
export class FeatureSwitcherComponent {
  protected readonly features: Feature[] = [
    {
      id: "error-tracking",
      title: "Errors",
      heading: "Every error, grouped and ready to fix.",
      body: "Report your website or application's exceptions, log messages, Content Security Policy violations, and more to one place to triage and resolve. GlitchTip works with Sentry's open source client SDKs to receive error data from your application.",
      points: [
        "Repeats of the same error grouped into one issue, with counts and trends",
        "Stack traces, breadcrumbs, tags, and release on every event",
        "Alerts by email or webhook when something new breaks",
      ],
      list: "hero-list",
      detail: "errors-detail",
      hover: SHOT_HOVER.errors,
      alt: "GlitchTip issue list opening an IntegrityError with its stack trace",
    },
    {
      id: "performance",
      title: "Performance",
      heading: "Find what is slow, without building dashboards.",
      body: "Find out where your app is slow. GlitchTip takes a simple, works out of the box approach. No dashboard building or metrics hunting. Just find your slowest web requests, database calls, and other transactions.",
      points: [
        "Your slowest requests, database calls, and transactions, ranked",
        "Works out of the box with the SDK you already use",
        "Traces from the same SDK that reports your errors",
      ],
      list: "performance-list",
      detail: "performance-detail",
      hover: SHOT_HOVER.performance,
      pan: 6,
      alt: "GlitchTip transaction list opening a span breakdown for POST /api/checkout",
    },
    {
      id: "uptime",
      title: "Uptime",
      heading: "Know the moment your site goes down.",
      body: "GlitchTip can ping your site and warn you when it's not responding. Or reverse it and send GlitchTip a request on schedule. If GlitchTip doesn't receive your ping, it sends you an alert via email or webhook.",
      points: [
        "Checks your URLs on the interval you choose",
        "Heartbeat monitors for cron jobs and background workers",
        "Alerts by email or webhook when a check fails",
      ],
      list: "uptime-list",
      detail: "uptime-detail",
      hover: SHOT_HOVER.uptime,
      pan: 4,
      alt: "GlitchTip uptime monitors opening Checkout API health with its response time chart",
    },
    {
      id: "logs",
      title: "Logs",
      heading: "Your logs, right next to your errors.",
      body: "Search and filter your application logs alongside your errors and performance data. Keep everything in one place for faster debugging.",
      points: [
        "Search and filter your application logs",
        "Logs sit alongside your errors and performance data",
        "One place to debug instead of three tools",
      ],
      list: "logs",
      alt: "GlitchTip log stream filtered by level and service",
    },
  ];

  protected readonly active = signal(0);
  protected readonly inView = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const io = new IntersectionObserver(
        ([entry]) => this.inView.set(entry.isIntersecting),
        { threshold: 0.35 },
      );
      io.observe(host);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  protected select(i: number) {
    this.active.set(i);
  }

  protected onKey(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      event.key
    ];
    if (!step) {
      return;
    }
    event.preventDefault();
    const n = this.features.length;
    this.select((this.active() + step + n) % n);
    const tabs = (event.currentTarget as HTMLElement).querySelectorAll(
      "button",
    );
    tabs[this.active()]?.focus();
  }
}
