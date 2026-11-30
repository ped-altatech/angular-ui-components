import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';
import { UiField } from '../field/field';

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

type DateRangeState = 'empty' | 'start-selected' | 'complete';
type DateSelectionAction = 'start' | 'restart' | 'complete';

@Component({
  selector: 'ui-date-range-picker',
  imports: [UiField],
  templateUrl: './date-range-picker.html',
  styleUrl: './date-range-picker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'null' },
})
export class UiDateRangePicker implements FormValueControl<DateRange> {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  readonly hint = input<string>('');
  readonly placeholder = input<string>('Selecione um período');
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly touched = input<boolean>(false);
  readonly errors = input<readonly ValidationError[]>([]);

  readonly value = model<DateRange>({ startDate: null, endDate: null });
  readonly touch = output<void>();

  readonly showCalendar = signal(false);
  readonly currentMonth = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  readonly pickerContainer = viewChild<ElementRef<HTMLElement>>('pickerContainer');

  readonly dayOfWeek = [
    { id: 0, abbreviation: 'Dom' },
    { id: 1, abbreviation: 'Seg' },
    { id: 2, abbreviation: 'Ter' },
    { id: 3, abbreviation: 'Qua' },
    { id: 4, abbreviation: 'Qui' },
    { id: 5, abbreviation: 'Sex' },
    { id: 6, abbreviation: 'Sáb' },
  ];

  readonly monthLabel = computed(() =>
    this.currentMonth().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
  );
  readonly rangeState = computed<DateRangeState>(() => {
    const { startDate, endDate } = this.value();
    if (!startDate) return 'empty';
    return endDate ? 'complete' : 'start-selected';
  });
  readonly daysInMonth = computed(() => {
    const date = this.currentMonth();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  });
  readonly firstDay = computed(() => {
    const date = this.currentMonth();
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  });
  readonly emptyDays = computed(() => Array.from({ length: this.firstDay() }));
  readonly daysArray = computed(() => Array.from({ length: this.daysInMonth() }, (_, i) => i + 1));
  readonly showErrors = computed(() => this.invalid() && this.touched());
  readonly describedBy = computed(() => {
    if (this.showErrors()) return `${this.id()}-error`;
    if (this.hint()) return `${this.id()}-hint`;
    return null;
  });

  toggleCalendar(): void {
    if (this.disabled()) return;

    if (this.showCalendar()) {
      this.closeCalendar();
      this.touch.emit();
      return;
    }

    const { startDate } = this.value();
    const date = startDate ?? new Date();
    this.currentMonth.set(new Date(date.getFullYear(), date.getMonth(), 1));
    this.showCalendar.set(true);
  }

  handlePrevMonth(): void {
    const date = this.currentMonth();
    this.currentMonth.set(new Date(date.getFullYear(), date.getMonth() - 1, 1));
  }

  handleNextMonth(): void {
    const date = this.currentMonth();
    this.currentMonth.set(new Date(date.getFullYear(), date.getMonth() + 1, 1));
  }

  handleDateSelect(day: number): void {
    if (this.disabled() || this.readonly()) return;

    const month = this.currentMonth();
    const selectedDate = new Date(month.getFullYear(), month.getMonth(), day);
    const { startDate, endDate } = this.value();
    const action: DateSelectionAction = !startDate || endDate
      ? 'start'
      : selectedDate < startDate
        ? 'restart'
        : 'complete';

    switch (action) {
      case 'start':
      case 'restart':
        this.value.set({ startDate: selectedDate, endDate: null });
        break;
      case 'complete':
        this.value.set({ startDate, endDate: selectedDate });
        this.closeCalendar();
        this.touch.emit();
        break;
    }
  }

  isSelected(day: number): boolean {
    const { startDate, endDate } = this.value();
    const date = this.dateForDay(day);
    return startDate?.getTime() === date.getTime() || endDate?.getTime() === date.getTime();
  }

  isInRange(day: number): boolean {
    const { startDate, endDate } = this.value();
    if (!startDate || !endDate) return false;

    const date = this.dateForDay(day);
    return date > startDate && date < endDate;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('pt-BR');
  }

  clearDate(): void {
    if (this.disabled() || this.readonly()) return;
    this.value.set({ startDate: null, endDate: null });
    this.touch.emit();
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    const target = event.target;
    if (
      this.showCalendar() &&
      target instanceof Node &&
      !this.pickerContainer()?.nativeElement.contains(target)
    ) {
      this.closeCalendar();
      this.touch.emit();
    }
  }

  dateForDay(day: number): Date {
    const month = this.currentMonth();
    return new Date(month.getFullYear(), month.getMonth(), day);
  }

  private closeCalendar(): void {
    this.showCalendar.set(false);
  }
}
