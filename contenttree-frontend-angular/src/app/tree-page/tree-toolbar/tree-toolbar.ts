import { AuthService } from '@/app/core/auth/auth.service';
import { LoadingService } from '@/app/core/loading-indicator/loading.service';
import {
  NodeDeleteDialog,
  NodeDeleteDialogData,
} from '@/app/tree-page/node-delete-dialog/node-delete-dialog';
import {
  NodeEditorDialog,
  NodeEditorDialogData,
  NodeEditorFormData,
} from '@/app/tree-page/node-editor-dialog/node-editor-dialog';
import { Dialog, DialogModule } from '@angular/cdk/dialog';
import { Component, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounce, form, FormField, minLength } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { TranslateBlockDirective, TranslateService } from '@ngx-translate/core';
import { TreePageService } from '../tree-page.service';

interface SearchFormData {
  searchText: string;
}

@Component({
  selector: 'app-tree-toolbar',
  imports: [
    MatIconModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    DialogModule,
    FormField,
    TranslateBlockDirective,
  ],
  templateUrl: './tree-toolbar.html',
  styleUrls: ['./tree-toolbar.scss'],
})
export class TreeToolbar {
  private static readonly SEARCH_DELAY_IN_MS = 500;

  private readonly treePageService = inject(TreePageService);
  private readonly loadingService = inject(LoadingService);
  private readonly authService = inject(AuthService);
  private readonly translate = inject(TranslateService);
  private readonly dialog = inject(Dialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly treeData = this.treePageService.treeData;
  protected readonly selectedNodeId = this.treePageService.selectedNodeId;
  protected readonly contentForSelectedNode = this.treePageService.contentForSelectedNode;
  protected readonly isManager = this.authService.isManager;

  private readonly searchModel = signal<SearchFormData>({
    searchText: '',
  });
  protected readonly searchForm = form(this.searchModel, (schemaPath) => {
    debounce(schemaPath.searchText, TreeToolbar.SEARCH_DELAY_IN_MS);

    minLength(schemaPath.searchText, 3, {
      message: this.translate.translate('tree-page.toolbar.search-field-3-chars-required'),
    });
  });

  protected readonly isLoading = this.loadingService.isLoading;

  constructor() {
    effect(() => {
      if (!this.searchForm().invalid()) {
        this.treePageService.searchText.set(this.searchForm.searchText().value());
      }
    });
  }

  protected addOrEditNode = (createMode: boolean): void => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment
    const dialogRef = this.dialog.open<NodeEditorFormData, NodeEditorDialogData>(NodeEditorDialog, {
      panelClass: 'content-tree-dialog',
      data: {
        createMode,
        selectedNode: this.selectedNodeId()
          ? this.treeData().getNodebyId(this.selectedNodeId()!)
          : null,
        content: createMode ? undefined : this.contentForSelectedNode.value()!.data,
      },
    });

    dialogRef.closed
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data: NodeEditorFormData | undefined) => {
        if (!data) {
          return;
        }

        (createMode
          ? this.treePageService.createNode({
              ...data,
              ...(this.selectedNodeId() ? { parentId: this.selectedNodeId()! } : {}),
            })
          : this.treePageService.updateSelectedNode(data)
        )
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe();
      });
  };

  protected deleteNode = (): void => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment
    const dialogRef = this.dialog.open<boolean, NodeDeleteDialogData>(NodeDeleteDialog, {
      panelClass: 'content-tree-dialog',
      data: {
        allNodesToDelete: [...this.treeData().iterateSubTree(this.selectedNodeId()!)],
      },
    });

    dialogRef.closed
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed: boolean | undefined) => {
        if (confirmed) {
          this.treePageService
            .deleteSelectedNode()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe();
        }
      });
  };
}
