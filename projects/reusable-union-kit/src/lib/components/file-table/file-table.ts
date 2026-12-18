import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { formatBytes } from '../../utils/conversion';
import { UiCheckbox } from '../checkbox/checkbox';
import { UiMenu, UiMenuItem } from '../menu/menu';
import { UiSkeleton } from '../skeleton/skeleton';

export interface FolderEntry {
  name: string;
  /** Caminho/prefixo da pasta, usado como identidade da linha. Sem ele, usa `name`. */
  prefix?: string;
}

export interface ObjectEntry {
  /** Chave única do arquivo (ex.: caminho completo no storage). */
  key: string;
  name: string;
  /** Tamanho em bytes. */
  size: number;
  /** Data ISO ou Date. */
  last_modified: string | Date;
}

export interface FileTableContent {
  folders: FolderEntry[];
  objects: ObjectEntry[];
}

export type FileTableEntry = FolderEntry | ObjectEntry;

export interface FileTableActionEvent {
  action: string;
  entry: FileTableEntry;
}

export const isFileEntry = (entry: FileTableEntry): entry is ObjectEntry => 'key' in entry;

/**
 * Identidade de uma linha: `key` para arquivos e `prefix` para pastas (sem `prefix`, usa `name`).
 * É a chave usada em `selectedKeys`.
 */
export const fileTableEntryKey = (entry: FileTableEntry): string =>
  isFileEntry(entry) ? entry.key : (entry.prefix ?? entry.name);

let nextId = 0;

/**
 * Lista de pastas e arquivos (ex.: um bucket de storage).
 * Pastas aparecem primeiro; cada linha é clicável e tem um menu de ações.
 * Com `selectable`, ganha uma coluna de checkboxes ligada a `[(selectedKeys)]`.
 */
@Component({
  imports: [DatePipe, UiCheckbox, UiMenu, UiSkeleton],
  selector: 'ui-file-table',
  styleUrl: './file-table.scss',
  templateUrl: './file-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiFileTable {
  readonly content = input<FileTableContent | null>(null);
  readonly isLoading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);

  /** Cabeçalhos das 4 colunas: nome, tamanho, data e ações. */
  readonly columns = input<readonly [string, string, string, string]>([
    'Nome',
    'Tamanho',
    'Modificado em',
    'Ações',
  ]);
  readonly optionsMenu = input<readonly UiMenuItem[]>([]);
  readonly optionsMenuFolder = input<readonly UiMenuItem[]>([]);

  readonly label = input<string>('Arquivos');
  readonly loadingRows = input<number>(12);
  readonly emptyText = input<string>('Nenhuma pasta ou arquivo encontrado');
  readonly invalidDataText = input<string>('Erro no retorno dos dados');
  readonly atText = input<string>('às');
  /** Fuso usado na data (ex.: '-0300'). Sem ele, usa o fuso do navegador. */
  readonly timezone = input<string | undefined>(undefined);
  readonly actionsLabel = input<string>('Ações');

  /** Mostra a coluna de checkboxes para seleção múltipla. */
  readonly selectable = input<boolean>(false);
  /**
   * Chaves selecionadas (veja `fileTableEntryKey`). A tabela não remove chaves que saíram de
   * `content`: quem limpa é o pai.
   */
  readonly selectedKeys = model<readonly string[]>([]);
  readonly selectAllLabel = input<string>('Selecionar todos');
  readonly selectRowLabel = input<(name: string) => string>((name) => `Selecionar ${name}`);

  readonly rowClick = output<FileTableEntry>();
  readonly menuAction = output<FileTableActionEvent>();

  protected readonly formatSize = formatBytes;
  protected readonly entryKey = fileTableEntryKey;
  protected readonly tableId = `ui-file-table-${nextId++}`;

  private readonly selectedSet = computed(() => new Set(this.selectedKeys()));

  /** Chaves das linhas exibidas agora (pastas + arquivos). */
  private readonly visibleKeys = computed(() => {
    const data = this.content();
    if (!data) return [];
    return [...data.folders, ...data.objects].map(fileTableEntryKey);
  });

  private readonly visibleSelectedCount = computed(() => {
    const selected = this.selectedSet();
    return this.visibleKeys().filter((key) => selected.has(key)).length;
  });

  protected readonly allSelected = computed(
    () => this.visibleKeys().length > 0 && this.visibleSelectedCount() === this.visibleKeys().length,
  );
  protected readonly someSelected = computed(() => this.visibleSelectedCount() > 0 && !this.allSelected());

  protected readonly tableState = computed<'loading' | 'error' | 'invalid' | 'empty' | 'content'>(() => {
    const data = this.content();
    const hasData = !!data && (data.folders.length > 0 || data.objects.length > 0);

    if (this.errorMessage()) return 'error';
    if (this.isLoading() && !hasData) return 'loading';
    if (!data) return 'invalid';
    if (!hasData) return 'empty';
    return 'content';
  });

  /** Quantidade de colunas, para o `colspan` das linhas de estado. */
  protected readonly columnCount = computed(() => (this.selectable() ? 5 : 4));

  protected isSelected(entry: FileTableEntry): boolean {
    return this.selectedSet().has(fileTableEntryKey(entry));
  }

  toggleEntry(entry: FileTableEntry, checked: boolean): void {
    const key = fileTableEntryKey(entry);
    const current = this.selectedKeys();
    if (checked === current.includes(key)) return;
    this.selectedKeys.set(checked ? [...current, key] : current.filter((k) => k !== key));
  }

  /** Marca ou desmarca só as linhas visíveis; chaves de fora (outras pastas) são mantidas. */
  toggleAll(checked: boolean): void {
    const visible = new Set(this.visibleKeys());
    const others = this.selectedKeys().filter((key) => !visible.has(key));
    this.selectedKeys.set(checked ? [...others, ...visible] : others);
  }

  onRowClick(entry: FileTableEntry): void {
    this.rowClick.emit(entry);
  }

  onMenuAction(item: UiMenuItem, entry: FileTableEntry): void {
    this.menuAction.emit({ action: item.id, entry });
  }
}
