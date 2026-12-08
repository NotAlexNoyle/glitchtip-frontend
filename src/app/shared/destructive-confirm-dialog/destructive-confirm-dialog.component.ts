import { Component, inject, ChangeDetectionStrategy } from "@angular/core";
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from "@angular/material/dialog";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from "@angular/forms";

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText: string;
  matchTarget: string; // either a project or organization slug.
  cancelText?: string;
}

function matchValidator(target: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value === target ? null : { mismatch: true };
}

@Component({
  selector: "gt-destructive-confirm-dialog",
  templateUrl: "./destructive-confirm-dialog.component.html",
  styleUrls: ["./destructive-confirm-dialog.component.scss"],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
})
export class DestructiveConfirmDialogComponent {
  readonly dialogRef = inject(MatDialogRef<DestructiveConfirmDialogComponent>);
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  defaultCancelText = $localize`Cancel`;

  // A form, because the app-wide ErrorStateMatcher only shows errors once a form is submitted.
  form = new FormGroup({
    typedConfirmation: new FormControl("", {
      nonNullable: true,
      validators: [matchValidator(this.data.matchTarget)],
    }),
  });

  respond(response: boolean): void {
    if (response && this.form.invalid) {
      return;
    }
    this.dialogRef.close(response);
  }
}
