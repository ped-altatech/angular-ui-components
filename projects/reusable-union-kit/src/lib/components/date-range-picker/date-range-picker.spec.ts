import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';

import { DateRange, UiDateRangePicker } from './date-range-picker';

@Component({
  imports: [FormField, UiDateRangePicker],
  template: `
    <ui-date-range-picker
      id="periodo"
      label="Período"
      [formField]="formulario.periodo"
    />
  `,
})
class FormHost {
  readonly model = signal<{ periodo: DateRange }>({
    periodo: { startDate: null, endDate: null },
  });
  readonly formulario = form(this.model);
}

describe('UiDateRangePicker', () => {
  it('integra com Signal Forms e reinicia a data inicial se a segunda data for anterior', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();

    const picker = fixture.debugElement.children[0].componentInstance as UiDateRangePicker;
    picker.currentMonth.set(new Date(2026, 0, 1));
    picker.showCalendar.set(true);
    fixture.detectChanges();

    const selectDay = (day: number) => {
      const buttons = Array.from(
        fixture.nativeElement.querySelectorAll('.day'),
      ) as HTMLButtonElement[];
      const button = buttons.find((element) => element.textContent?.trim() === String(day));
      button?.click();
    };

    selectDay(10);
    expect(fixture.componentInstance.model().periodo).toEqual({
      startDate: new Date(2026, 0, 10),
      endDate: null,
    });

    selectDay(5);
    expect(fixture.componentInstance.model().periodo).toEqual({
      startDate: new Date(2026, 0, 5),
      endDate: null,
    });

    selectDay(15);
    expect(fixture.componentInstance.model().periodo).toEqual({
      startDate: new Date(2026, 0, 5),
      endDate: new Date(2026, 0, 15),
    });
    expect(picker.showCalendar()).toBe(false);
  });

  it('limpa o intervalo selecionado', async () => {
    const fixture = TestBed.createComponent(UiDateRangePicker);
    fixture.componentRef.setInput('id', 'periodo');
    fixture.componentRef.setInput('label', 'Período');
    fixture.componentInstance.value.set({
      startDate: new Date(2026, 0, 5),
      endDate: new Date(2026, 0, 15),
    });
    await fixture.whenStable();

    fixture.componentInstance.clearDate();

    expect(fixture.componentInstance.value()).toEqual({ startDate: null, endDate: null });
  });
});
