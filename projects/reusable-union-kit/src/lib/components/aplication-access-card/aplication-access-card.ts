import { Component, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UiButton } from '../button/button';

@Component({
  imports: [NgOptimizedImage, RouterLink, UiButton],
  selector: 'ui-aplication-access-card',
  styleUrl: './aplication-access-card.scss',
  templateUrl: './aplication-access-card.html',
})
export class AplicationAccessCard {
  readonly img = input.required<{ src: string; system: string; width: string; height: string }>();
  readonly project = input.required<{ system: string; description: string; link: string }>();
}
