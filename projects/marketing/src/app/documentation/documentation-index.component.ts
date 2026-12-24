import { Component, ChangeDetectionStrategy, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { LinksService } from "../links.service";
import { DOCS_NAV, POPULAR_SDKS } from "./docs-nav";

@Component({
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: "./documentation-index.component.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ["./documentation-index.component.scss"],
})
export class DocumentationIndexComponent {
  protected readonly nav = DOCS_NAV;
  protected readonly registerLink = inject(LinksService).registerLink;

  // Sections of the install guide; one-click hosts start at PikaPods.
  protected readonly installs = [
    { name: "Docker Compose", fragment: "docker-compose" },
    { name: "Helm", fragment: "helm" },
    { name: "One-click hosts", fragment: "pikapods" },
  ];

  protected readonly sdks = POPULAR_SDKS;
}
