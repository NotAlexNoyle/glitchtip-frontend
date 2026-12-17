import { ChangeDetectionStrategy, Component } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { Band, BandsComponent } from "../bands/bands.component";

// The newsletter band: the Mailchimp signup between transit bands.
@Component({
  selector: "mkt-newsletter",
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    BandsComponent,
  ],
  templateUrl: "./newsletter.component.html",
  styleUrl: "./newsletter.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsletterComponent {
  // Newsletter map centred on the form (x 0): bands stay outside its 560px
  // column, overshoot both hairlines and are faint at the page edges.
  protected readonly newsBands: Band[] = [
    {
      color: "red",
      d: "M470 -24 V90 q0 40 -40 40 H370 q-40 0 -40 40 V250 q0 40 40 40 H430 q40 0 40 40 V664",
      fade: [0, 0, 0, 220],
    },
    {
      color: "charcoal",
      d: "M980 350 H420 q-40 0 -40 40 V664",
      fade: [960, 0, 420, 0],
    },
    {
      color: "grey",
      d: "M640 -24 V664",
      fade: [0, 0, 0, 380],
    },
    {
      color: "light",
      d: "M-480 -24 V260 q0 40 -40 40 H-980",
      fade: [-960, 0, -480, 0],
    },
    {
      color: "red",
      d: "M-980 140 H-420 q40 0 40 40 V664",
      fade: [-960, 0, -420, 0],
    },
  ];
}
