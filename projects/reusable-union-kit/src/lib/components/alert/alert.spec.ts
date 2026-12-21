import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UiAlert } from './alert';

describe('UiAlert', () => {
  let fixture: ComponentFixture<UiAlert>;
  let el: HTMLElement;

  const set = async (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(UiAlert);
    fixture.componentRef.setInput('text', 'O versionamento não pode ser desativado.');
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  it('é info e estático (role note) por padrão, com o texto', () => {
    expect(el.classList).toContain('ui-alert-info');
    expect(el.getAttribute('role')).toBe('note');
    expect(el.querySelector('.alert-message')!.textContent).toContain(
      'O versionamento não pode ser desativado.',
    );
  });

  it('aplica a classe do tipo sem virar região viva', async () => {
    await set('variant', 'error');
    expect(el.classList).toContain('ui-alert-error');
    expect(el.getAttribute('role')).toBe('note');
  });

  it('com live, anuncia: alert para erro e status para os outros', async () => {
    await set('live', true);
    await set('variant', 'warning');
    expect(el.getAttribute('role')).toBe('status');

    await set('variant', 'error');
    expect(el.getAttribute('role')).toBe('alert');
  });

  it('anuncia o tipo para leitor de tela e aceita texto próprio', async () => {
    await set('variant', 'warning');
    expect(el.querySelector('.visually-hidden')!.textContent).toContain('Atenção:');

    await set('typeLabel', 'Warning');
    expect(el.querySelector('.visually-hidden')!.textContent).toContain('Warning:');
    expect(el.querySelector('.alert-icon')!.getAttribute('aria-hidden')).toBe('true');
  });
});

@Component({
  imports: [UiAlert],
  template: `<ui-alert variant="success">Salvo com <strong>sucesso</strong>.</ui-alert>`,
})
class Host {}

describe('UiAlert com conteúdo projetado', () => {
  it('mostra o conteúdo quando não há text', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const mensagem = fixture.nativeElement.querySelector('.alert-message');
    expect(mensagem.querySelector('strong').textContent).toBe('sucesso');
  });
});
