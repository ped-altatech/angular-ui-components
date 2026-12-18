import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileTableActionEvent, FileTableEntry, fileTableEntryKey, UiFileTable } from './file-table';

const CONTEUDO = {
  folders: [{ name: 'documentos', prefix: 'documentos/' }],
  objects: [{ key: 'relatorio.pdf', name: 'relatorio.pdf', size: 2048, last_modified: '2026-10-20T14:30:00Z' }],
};

describe('UiFileTable', () => {
  let fixture: ComponentFixture<UiFileTable>;
  let el: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(UiFileTable);
    fixture.componentRef.setInput('content', CONTEUDO);
    fixture.componentRef.setInput('optionsMenu', [{ id: 'baixar', label: 'Baixar' }]);
    fixture.componentRef.setInput('optionsMenuFolder', [{ id: 'abrir', label: 'Abrir' }]);
    fixture.componentRef.setInput('timezone', 'UTC');
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  const set = async (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
  };

  it('lista pastas antes dos arquivos, com tamanho e data formatados', () => {
    const linhas = Array.from(el.querySelectorAll('.storage-row'));
    expect(linhas.map((tr) => tr.querySelector('.name-label')!.textContent!.trim())).toEqual([
      'documentos',
      'relatorio.pdf',
    ]);
    expect(linhas[1].textContent).toContain('2.00 KB');
    expect(linhas[1].textContent).toContain('20/10/2026');
    expect(linhas[1].textContent).toContain('às 14:30');
  });

  it('emite rowClick pelo clique na linha e pelo botão do nome (teclado)', () => {
    const clicadas: FileTableEntry[] = [];
    fixture.componentInstance.rowClick.subscribe((e) => clicadas.push(e));

    el.querySelector<HTMLElement>('.storage-row')!.click();
    el.querySelectorAll<HTMLButtonElement>('.name-cell')[1].click();

    expect(clicadas.map((e) => e.name)).toEqual(['documentos', 'relatorio.pdf']);
  });

  it('emite a ação do menu sem disparar o clique da linha', async () => {
    const acoes: FileTableActionEvent[] = [];
    const linhas = vi.fn();
    fixture.componentInstance.menuAction.subscribe((a) => acoes.push(a));
    fixture.componentInstance.rowClick.subscribe(linhas);

    el.querySelectorAll<HTMLButtonElement>('.menu-trigger')[1].click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('[role="menuitem"]')!.click();

    expect(acoes).toEqual([{ action: 'baixar', entry: CONTEUDO.objects[0] }]);
    expect(linhas).not.toHaveBeenCalled();
  });

  it('mostra os estados de carregando, vazio, erro e dados inválidos', async () => {
    await set('content', null);
    await set('isLoading', true);
    expect(el.querySelector('ui-skeleton')).not.toBeNull();

    await set('isLoading', false);
    expect(el.querySelector('.state-title')!.textContent).toContain('Erro no retorno dos dados');

    await set('content', { folders: [], objects: [] });
    expect(el.querySelector('.empty-state')!.textContent).toContain('Nenhuma pasta ou arquivo');

    await set('errorMessage', 'Sem permissão');
    expect(el.querySelector('[role="alert"]')!.textContent).toContain('Sem permissão');
  });
});

describe('UiFileTable com seleção', () => {
  let fixture: ComponentFixture<UiFileTable>;
  let el: HTMLElement;

  const set = async (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
  };
  const selecionadas = () => fixture.componentInstance.selectedKeys();
  const checkboxLinha = (nome: string) =>
    el.querySelector<HTMLInputElement>(`tbody input[aria-label="Selecionar ${nome}"]`)!;
  const checkboxTodos = () => el.querySelector<HTMLInputElement>('thead input[type="checkbox"]')!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(UiFileTable);
    fixture.componentRef.setInput('content', CONTEUDO);
    fixture.componentRef.setInput('selectable', true);
    await fixture.whenStable();
    el = fixture.nativeElement;
  });

  it('sem selectable não renderiza checkboxes nem a coluna extra', async () => {
    await set('selectable', false);
    expect(el.querySelector('ui-checkbox')).toBeNull();
    expect(el.querySelectorAll('col')).toHaveLength(4);
    expect(el.querySelector('.storage-row-selected')).toBeNull();
  });

  it('adiciona a coluna de seleção sem mexer nos 4 cabeçalhos', () => {
    const cabecalhos = Array.from(el.querySelectorAll('thead th'));
    expect(cabecalhos).toHaveLength(5);
    expect(cabecalhos[1].textContent!.trim()).toBe('Nome');
    expect(checkboxTodos().getAttribute('aria-label')).toBe('Selecionar todos');
    expect(checkboxLinha('documentos')).not.toBeNull();
  });

  it('marcar e desmarcar uma linha atualiza selectedKeys e o destaque', async () => {
    checkboxLinha('relatorio.pdf').click();
    await fixture.whenStable();
    expect(selecionadas()).toEqual(['relatorio.pdf']);
    expect(el.querySelectorAll('.storage-row')[1].classList).toContain('storage-row-selected');

    checkboxLinha('documentos').click();
    expect(selecionadas()).toEqual(['relatorio.pdf', 'documentos/']);

    checkboxLinha('relatorio.pdf').click();
    await fixture.whenStable();
    expect(selecionadas()).toEqual(['documentos/']);
    expect(el.querySelectorAll('.storage-row')[1].classList).not.toContain('storage-row-selected');
  });

  it('selecionar todos marca e desmarca só os itens visíveis', async () => {
    await set('selectedKeys', ['outra-pasta/x.txt']);

    checkboxTodos().click();
    await fixture.whenStable();
    expect(selecionadas()).toEqual(['outra-pasta/x.txt', 'documentos/', 'relatorio.pdf']);
    expect(checkboxTodos().checked).toBe(true);

    checkboxTodos().click();
    await fixture.whenStable();
    expect(selecionadas()).toEqual(['outra-pasta/x.txt']);
    expect(checkboxTodos().checked).toBe(false);
  });

  it('fica indeterminado quando só parte está selecionada', async () => {
    await set('selectedKeys', ['documentos/']);
    expect(checkboxTodos().indeterminate).toBe(true);
    expect(checkboxTodos().checked).toBe(false);

    checkboxTodos().click();
    await fixture.whenStable();
    expect(selecionadas()).toEqual(['documentos/', 'relatorio.pdf']);
    expect(checkboxTodos().indeterminate).toBe(false);
  });

  it('o clique no checkbox não emite rowClick', () => {
    const linhas = vi.fn();
    fixture.componentInstance.rowClick.subscribe(linhas);

    checkboxLinha('documentos').click();
    el.querySelector<HTMLElement>('tbody .select-cell')!.click();
    checkboxTodos().click();

    expect(linhas).not.toHaveBeenCalled();
  });

  it('mantém a seleção quando content é recarregado com as mesmas chaves', async () => {
    checkboxLinha('relatorio.pdf').click();
    await set('content', structuredClone(CONTEUDO));

    expect(selecionadas()).toEqual(['relatorio.pdf']);
    expect(checkboxLinha('relatorio.pdf').checked).toBe(true);
    expect(checkboxLinha('documentos').checked).toBe(false);
  });

  it('não mostra checkboxes nos estados de carregando, erro, vazio e inválido', async () => {
    await set('content', null);
    await set('isLoading', true);
    expect(el.querySelector('ui-checkbox')).toBeNull();

    await set('isLoading', false);
    expect(el.querySelector('ui-checkbox')).toBeNull();

    await set('content', { folders: [], objects: [] });
    expect(el.querySelector('ui-checkbox')).toBeNull();
    expect(el.querySelector('.state-row td')!.getAttribute('colspan')).toBe('5');

    await set('errorMessage', 'Sem permissão');
    expect(el.querySelector('ui-checkbox')).toBeNull();
  });

  it('usa os textos configuráveis e fileTableEntryKey', async () => {
    await set('selectAllLabel', 'Select all');
    await set('selectRowLabel', (nome: string) => `Select ${nome}`);
    expect(checkboxTodos().getAttribute('aria-label')).toBe('Select all');
    expect(el.querySelector('tbody input[aria-label="Select documentos"]')).not.toBeNull();

    expect(fileTableEntryKey(CONTEUDO.folders[0])).toBe('documentos/');
    expect(fileTableEntryKey({ name: 'sem-prefixo' })).toBe('sem-prefixo');
    expect(fileTableEntryKey(CONTEUDO.objects[0])).toBe('relatorio.pdf');
  });
});
