import { Component, inject, ChangeDetectionStrategy } from "@angular/core";
import { LinksService } from "./links.service";
import { RouterLink } from "@angular/router";
import { PaymentComponent } from "./shared/payment/payment.component";
import { MatButtonModule } from "@angular/material/button";
import { FeatureSwitcherComponent } from "./shared/feature-switcher/feature-switcher.component";
import { RevealDirective } from "./shared/reveal.directive";
import { ProductTourComponent } from "./shared/product-tour/product-tour.component";
import { SHOT_HOVER } from "./shared/product-tour/product-shots";
import { GlyphFieldComponent } from "./shared/glyph-field/glyph-field.component";
import { Band, BandsComponent } from "./shared/bands/bands.component";
import { NewsletterComponent } from "./shared/newsletter/newsletter.component";

@Component({
  selector: "marketing-home",
  imports: [
    MatButtonModule,
    RouterLink,
    PaymentComponent,
    FeatureSwitcherComponent,
    RevealDirective,
    ProductTourComponent,
    GlyphFieldComponent,
    BandsComponent,
    NewsletterComponent,
  ],
  templateUrl: "./home.component.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ["./home.component.scss"],
})
export class HomeComponent {
  private links = inject(LinksService);

  registerLink = this.links.registerLink;
  protected readonly hover = SHOT_HOVER;

  // Hero map in pane px, so negative x runs left under the copy. The product
  // card's corner sits at 168,184 and the pane bands end under it. Red is the
  // one colour.
  protected readonly heroBands: Band[] = [
    {
      color: "grey",
      // Drops in above the copy, then runs on under the product.
      d: "M-360 -20 V60 a40 40 0 0 0 40 40 H470 a40 40 0 0 1 40 40 V260",
      fade: [0, -20, 0, 120],
    },
    {
      color: "red",
      d: "M92 -20 V500 a40 40 0 0 0 40 40 H260",
      fade: [0, 0, 0, 340],
    },
    { color: "light", d: "M380 -20 V260", fade: [0, 0, 0, 184] },
    {
      color: "grey",
      // Enters past the pane's right edge at any width, so it never shows an end.
      d: "M1800 56 H700 a40 40 0 0 0 -40 40 V260",
      fade: [1400, 0, 700, 0],
    },
    {
      color: "charcoal",
      // Starts past the 960px hero cap so tall screens never see its end.
      d: "M30 1100 V470 a40 40 0 0 1 40 -40 H260",
      fade: [0, 900, 0, 430],
    },
  ];
  // Mirrors the top grey from below, measured up from the hero's bottom edge
  // so it clears the button at any height.
  protected readonly heroFootBands: Band[] = [
    {
      color: "light",
      d: "M-360 220 V168 a40 40 0 0 1 40 -40 H600",
      fade: [0, 200, 0, 128],
    },
  ];
}
