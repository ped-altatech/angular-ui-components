import { Component, input, output, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { UiButton } from '../../button/button';
import { UiInputPassword } from '../../input-password/input-password';
import { UiTwoFactorSetupTexts } from '../two-factor-setup.types';

@Component({
  selector: 'ui-two-factor-password-step',
  imports: [FormRoot, FormField, UiInputPassword, UiButton],
  templateUrl: './password-step.html',
  styleUrl: '../step.scss',
})
export class PasswordStep {
  readonly texts = input.required<UiTwoFactorSetupTexts>();
  readonly loading = input(false);
  readonly passwordSubmit = output<string>();

  private readonly model = signal({ password: '' });

  protected readonly form = form(
    this.model,
    (path) => required(path.password, { message: () => this.texts().passwordRequired }),
    {
      submission: {
        action: async (field) => {
          if (!this.loading()) this.passwordSubmit.emit(field().value().password);
        },
      },
    },
  );
}
