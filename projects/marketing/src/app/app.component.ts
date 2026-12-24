import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  afterNextRender,
  computed,
  inject,
  signal,
  ChangeDetectionStrategy,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { filter, map } from "rxjs";
import { Location, ViewportScroller } from "@angular/common";
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from "@angular/router";
import { LinksService } from "./links.service";
import { MatToolbar } from "@angular/material/toolbar";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule, MatIconRegistry } from "@angular/material/icon";
import { SupportChatService } from "./shared/support-chat.service";
import { fadeInLazyImages } from "./shared/lazy-image-fade";

@Component({
  selector: "mkt-root",
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbar,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: "./app.component.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./app.component.scss",
})
export class AppComponent implements OnInit {
  private links = inject(LinksService);
  private matIconRegistry = inject(MatIconRegistry);
  private supportChat = inject(SupportChatService);
  private viewportScroller = inject(ViewportScroller);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private destroyRef = inject(DestroyRef);

  title = "glitchtip-marketing";
  registerLink = this.links.registerLink;
  loginLink = this.links.loginLink;
  mobileMenuOpen = signal(false);

  // SDK guides live in the docs shell, so they count as Documentation too.
  private router = inject(Router);
  private url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    // Before the first navigation ends, router.url is "/"; the location has the real path.
    { initialValue: inject(Location).path() },
  );
  protected readonly inDocs = computed(() =>
    /^\/(documentation|sdkdocs)(\/|$|[?#])/.test(this.url()),
  );

  constructor() {
    afterNextRender(() =>
      fadeInLazyImages(this.host.nativeElement, this.destroyRef),
    );
  }

  toggleMobileMenu() {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
  }

  ngOnInit() {
    // Router anchor scrolling ignores scroll-padding-top; match it in styles.scss.
    this.viewportScroller.setOffset([0, 88]);
    this.matIconRegistry.setDefaultFontSetClass("material-symbols");
    this.supportChat.resumeExistingConversation();
  }
}
