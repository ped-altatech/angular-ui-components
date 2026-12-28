import { Component, computed, input, output } from '@angular/core';
import { UiButton } from '../button/button';
import { UiModal } from '../modal/modal';
import { CodeStep } from './code-step/code-step';
import { PasswordStep } from './password-step/password-step';
import {
  UI_TWO_FACTOR_SETUP_TEXTS,
  UiTwoFactorSetupTexts,
  UiTwoFactorStep,
} from './two-factor-setup.types';

/**
 * Modal de ativação da autenticação de dois fatores.
 * Só cuida do visual: quem usa controla a etapa e chama a API ao receber os eventos.
 */
@Component({
  selector: 'ui-two-factor-setup',
  imports: [UiModal, UiButton, PasswordStep, CodeStep],
  templateUrl: './two-factor-setup.html',
  styleUrls: ['./step.scss', './two-factor-setup.scss'],
})
export class UiTwoFactorSetup {
  readonly step = input.required<UiTwoFactorStep>();
  /** Endereço da imagem do QR Code (URL ou `data:image/png;base64,...`). */
  readonly qrCode = input<string | null>(null);
  readonly recoveryCode = input<string | null>(null);
  /** Bloqueia os botões de envio enquanto a API responde. */
  readonly loading = input(false);
  /** Destaca o código como inválido. */
  readonly codeInvalid = input(false);
  /** Imagens opcionais da verificação do código e da conclusão. */
  readonly codeImage = input<string | null>(null);
  readonly successImage = input<string | null>(null);
  /** Substitui apenas os textos informados. */
  readonly texts = input<Partial<UiTwoFactorSetupTexts>>({});

  readonly passwordSubmit = output<string>();
  readonly codeSubmit = output<string>();
  readonly back = output<void>();
  readonly recoveryCodeCopied = output<void>();
  readonly copyFailed = output<void>();
  /** Emitido pelo botão fechar e pelo "Finalizar". */
  readonly close = output<void>();

  protected readonly steps: readonly UiTwoFactorStep[] = [1, 2, 3];
  protected readonly allTexts = computed(() => ({ ...UI_TWO_FACTOR_SETUP_TEXTS, ...this.texts() }));
}
