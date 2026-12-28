import { Component, DOCUMENT, inject, input, output, signal } from '@angular/core';
import { UiButton } from '../../button/button';
import { UiCopyTextButton } from '../../copy-text-button/copy-text-button';
import { UiOtpInput } from '../../otp-input/otp-input';
import { UiTwoFactorSetupTexts } from '../two-factor-setup.types';

@Component({
  selector: 'ui-two-factor-code-step',
  imports: [UiButton, UiCopyTextButton, UiOtpInput],
  templateUrl: './code-step.html',
  styleUrls: ['../step.scss', './code-step.scss'],
})
export class CodeStep {
  private readonly document = inject(DOCUMENT);

  readonly texts = input.required<UiTwoFactorSetupTexts>();
  readonly loading = input(false);
  readonly invalid = input(false);
  readonly qrCode = input<string | null>(null);
  readonly recoveryCode = input<string | null>(null);
  readonly image = input<string | null>(null);

  readonly codeSubmit = output<string>();
  readonly back = output<void>();
  readonly recoveryCodeCopied = output<void>();
  readonly copyFailed = output<void>();

  /** Só tem valor quando todos os dígitos estão preenchidos. */
  protected readonly code = signal('');

  /**
   * `navigator.clipboard` só existe em HTTPS ou localhost. Sem ele, copia pela seleção do texto,
   * que continua selecionado para a cópia manual se isso também falhar.
   */
  protected copyFromSelection(element: HTMLElement): void {
    const selection = this.document.getSelection();
    selection?.selectAllChildren(element);

    if (!this.document.execCommand?.('copy')) {
      this.copyFailed.emit();
      return;
    }

    selection?.removeAllRanges();
    this.recoveryCodeCopied.emit();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.code() && !this.loading()) this.codeSubmit.emit(this.code());
  }
}
