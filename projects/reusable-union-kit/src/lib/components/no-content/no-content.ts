import { Component, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

@Component({
  imports: [NgOptimizedImage],
  selector: 'ui-no-content',
  styleUrl: './no-content.scss',
  templateUrl: './no-content.html',
})
export class UiNoContent {
  readonly text = input.required<string>();
  readonly img = input.required<{ src: string; alt: string; height: string; width: string }>();
}
