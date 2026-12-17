import {
  Component,
  OnInit,
  input,
  inject,
  signal,
  ChangeDetectionStrategy,
} from "@angular/core";
import { MatTabsModule } from "@angular/material/tabs";
import { LinksService } from "../../links.service";
import { environment } from "src/environments/environment";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatIcon } from "@angular/material/icon";
import { MatTooltip } from "@angular/material/tooltip";
import { MatExpansionModule } from "@angular/material/expansion";
import { MatButtonToggleModule } from "@angular/material/button-toggle";
import { DecimalPipe, NgTemplateOutlet } from "@angular/common";
import { PanelComponent } from "src/app/shared/panel/panel.component";
import { PricingAddonCardComponent } from "../pricing-addon-card/pricing-addon-card.component";
import { hostedFaqs, selfHostedFaqs } from "./payment-faqs";
import {
  PlanOption,
  planOptions,
  selfHostedPlanOptions,
} from "./payment-plans";

@Component({
  selector: "mkt-payment",
  templateUrl: "./payment.component.html",
  imports: [
    DecimalPipe,
    MatTabsModule,
    NgTemplateOutlet,
    PanelComponent,
    MatIcon,
    MatTooltip,
    MatExpansionModule,
    MatButtonModule,
    MatButtonToggleModule,
    RouterLink,
    PricingAddonCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ["./payment.component.scss"],
})
export class PaymentComponent implements OnInit {
  private links = inject(LinksService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly pricingPage = input<boolean>(false);
  billingEmail = environment.billingEmail;
  registerLink = this.links.registerLink;
  selectedTab = signal(0);
  billingPeriod = signal<"monthly" | "annual">("monthly");
  // Plans whose feature list is open on phones.
  protected readonly expanded = signal<ReadonlySet<string>>(new Set());

  hostedFaqs = hostedFaqs;
  selfHostedFaqs = selfHostedFaqs;
  planOptions = planOptions;
  selfHostedPlanOptions = selfHostedPlanOptions;
  // One billing toggle per tab, shown only where a plan has an annual price.
  hostedHasAnnual = planOptions.some((p) => p.annualPrice);
  selfHostedHasAnnual = selfHostedPlanOptions.some(
    (p) => p.annualPrice && p.annualPrice !== "Custom",
  );

  protected toggleFeatures(plan: string) {
    this.expanded.update((open) => {
      const next = new Set(open);
      if (!next.delete(plan)) next.add(plan);
      return next;
    });
  }

  ctaHref(product: PlanOption, hosted: boolean) {
    if (hosted) return this.registerLink;
    return product.paymentLinks
      ? product.paymentLinks[this.billingPeriod()]
      : product.ctaUrl;
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get("plan") === "self-hosted") {
      this.selectedTab.set(1);
    }
  }

  setSelectedTab(value: number) {
    this.selectedTab.set(value);
    // Sync ?plan= only on the pricing page: navigating the current route from
    // an embedding page (e.g. home) triggers scroll restoration.
    if (this.pricingPage()) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { plan: value === 1 ? "self-hosted" : null },
        queryParamsHandling: "merge",
        replaceUrl: true,
      });
    }
  }
}
