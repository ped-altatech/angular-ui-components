import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type UiAlertType = 'info' | 'warning' | 'error' | 'success';

const TYPE_LABELS: Record<UiAlertType, string> = {
  info: 'Informação',
  warning: 'Atenção',
  error: 'Erro',
  success: 'Sucesso',
};

@Component({
  imports: [],
  selector: 'ui-alert',
  styleUrl: './alert.scss',
  templateUrl: './alert.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ui-alert',
    '[class.ui-alert-info]': "variant() === 'info'",
    '[class.ui-alert-warning]': "variant() === 'warning'",
    '[class.ui-alert-error]': "variant() === 'error'",
    '[class.ui-alert-success]': "variant() === 'success'",
    '[attr.role]': 'role()',
  },
})
export class UiAlert {
  readonly variant = input.required<UiAlertType>();
  readonly text = input<string>('');
  readonly typeLabel = input<string>('');
  readonly live = input<boolean>(false);

  protected readonly role = computed(() => {
    if (!this.live()) return 'note';
    return this.variant() === 'error' ? 'alert' : 'status';
  });

  protected readonly srLabel = computed(() => this.typeLabel() || TYPE_LABELS[this.variant()]);
}
