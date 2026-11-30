import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';

import { UiInputDate } from './input-date';

@Component({
  imports: [FormField, UiInputDate],
  template: `
    <ui-input-date
      id="nascimento"
      label="Data de nascimento"
      [allowPastDates]="true"
      [formField]="cadastro.nascimento"
    />
  `,
})
class FormHost {
  readonly model = signal({ nascimento: '' });
  readonly cadastro = form(this.model, (p) => required(p.nascimento, { message: 'Obrigatória' }));
}

describe('UiInputDate com Signal Forms', () => {
  it('aplica a máscara, grava a data em ISO UTC e formata valores externos', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    input.value = '01021990';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(input.value).toBe('01/02/1990');
    expect(fixture.componentInstance.model().nascimento).toBe('1990-02-01T00:00:00.000Z');

    fixture.componentInstance.model.set({ nascimento: '2026-11-27T00:00:00.000Z' });
    await fixture.whenStable();
    expect(input.value).toBe('27/11/2026');
  });

  it('rejeita datas impossíveis e mostra o erro sem emitir alertas', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    input.value = '31022026';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.model().nascimento).toBe('');
    expect(fixture.nativeElement.querySelector('#nascimento-error').textContent).toContain(
      'Informe uma data válida.',
    );
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('bloqueia datas passadas quando allowPastDates está desativado', async () => {
    const fixture = TestBed.createComponent(UiInputDate);
    fixture.componentRef.setInput('id', 'data');
    fixture.componentRef.setInput('label', 'Data');
    await fixture.whenStable();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const value = [
      String(yesterday.getDate()).padStart(2, '0'),
      String(yesterday.getMonth() + 1).padStart(2, '0'),
      yesterday.getFullYear(),
    ].join('');
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.value()).toBe('');
    expect(fixture.nativeElement.querySelector('#data-error').textContent).toContain(
      'A data não pode ser anterior à data atual.',
    );
  });

  it('marca o campo como tocado no blur e exibe a validação do formulário', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(fixture.componentInstance.cadastro.nascimento().touched()).toBe(true);
    expect(fixture.nativeElement.querySelector('#nascimento-error').textContent).toContain(
      'Obrigatória',
    );
  });
});
