import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiTwoFactorSetup } from './two-factor-setup';
import { UiTwoFactorStep } from './two-factor-setup.types';

describe('UiTwoFactorSetup', () => {
  let fixture: ComponentFixture<UiTwoFactorSetup>;
  let element: HTMLElement;

  async function setup(step: UiTwoFactorStep) {
    await TestBed.configureTestingModule({ imports: [UiTwoFactorSetup] }).compileComponents();
    fixture = TestBed.createComponent(UiTwoFactorSetup);
    element = fixture.nativeElement;
    fixture.componentRef.setInput('step', step);
    await fixture.whenStable();
  }

  const submit = () =>
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

  const typeCode = (code: string) =>
    element.querySelectorAll<HTMLInputElement>('ui-otp-input input').forEach((field, index) => {
      field.value = code[index];
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });

  it('emits the password only when it is filled', async () => {
    await setup(1);
    const onPassword = vi.fn();
    fixture.componentInstance.passwordSubmit.subscribe(onPassword);
    submit();
    await fixture.whenStable();
    expect(onPassword).not.toHaveBeenCalled();

    const field = element.querySelector<HTMLInputElement>('#ui-two-factor-password')!;
    field.value = 'segredo';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    submit();
    await vi.waitFor(() => expect(onPassword).toHaveBeenCalledWith('segredo'));
  });

  it('forgets the password when the step changes', async () => {
    await setup(1);
    const field = () => element.querySelector<HTMLInputElement>('#ui-two-factor-password')!;
    field().value = 'segredo';
    field().dispatchEvent(new Event('input', { bubbles: true }));
    fixture.componentRef.setInput('step', 2);
    await fixture.whenStable();
    fixture.componentRef.setInput('step', 1);
    await fixture.whenStable();
    expect(field().value).toBe('');
  });

  it('shows the recovery code and emits only a complete code', async () => {
    await setup(2);
    fixture.componentRef.setInput('recoveryCode', 'CODE-1');
    await fixture.whenStable();
    expect(element.querySelector('code')?.textContent).toBe('CODE-1');

    const onCode = vi.fn();
    fixture.componentInstance.codeSubmit.subscribe(onCode);
    typeCode('123456');
    submit();
    expect(onCode).toHaveBeenCalledExactlyOnceWith('123456');

    const digits = element.querySelectorAll('ui-otp-input input');
    digits[5].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    submit();
    expect(onCode).toHaveBeenCalledTimes(1);
  });

  it('copies from the selection when the clipboard API is not available', async () => {
    await setup(2);
    fixture.componentRef.setInput('recoveryCode', 'CODE-1');
    await fixture.whenStable();
    const onCopied = vi.fn();
    const onFailed = vi.fn();
    fixture.componentInstance.recoveryCodeCopied.subscribe(onCopied);
    fixture.componentInstance.copyFailed.subscribe(onFailed);
    const copy = () =>
      element.querySelector<HTMLButtonElement>('ui-copy-text-button button')!.click();

    let selected = '';
    const execCommand = vi.fn(() => {
      selected = document.getSelection()!.toString();
      return true;
    });
    vi.stubGlobal('navigator', { clipboard: undefined });
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });
    try {
      copy();
      await vi.waitFor(() => expect(onCopied).toHaveBeenCalledTimes(1));
      expect(selected).toBe('CODE-1');
      expect(onFailed).not.toHaveBeenCalled();

      execCommand.mockReturnValue(false);
      copy();
      await vi.waitFor(() => expect(onFailed).toHaveBeenCalledTimes(1));
      expect(onCopied).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
      Reflect.deleteProperty(document, 'execCommand');
    }
  });

  it('marks the finished steps, accepts custom texts and closes at the end', async () => {
    await setup(3);
    fixture.componentRef.setInput('texts', { finish: 'Concluir' });
    await fixture.whenStable();
    expect(element.querySelectorAll('.steps .completed').length).toBe(2);
    expect(element.querySelector('h2')?.textContent).toBe('Autenticação ativada');

    const onClose = vi.fn();
    fixture.componentInstance.close.subscribe(onClose);
    const button = element.querySelector<HTMLButtonElement>('.actions button')!;
    expect(button.textContent).toContain('Concluir');
    button.click();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
