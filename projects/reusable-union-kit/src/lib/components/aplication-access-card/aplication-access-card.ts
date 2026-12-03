import { Component, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UiButton } from '../button/button';

interface UiAplicationAccessCardProps {
  img: {
    src: string;
    system: string;
    width: string;
    height: string;
  };
  project: {
    system: string;
    description: string;
    link: string;
  };
  permission: string | null;
}

@Component({
  imports: [NgOptimizedImage, RouterLink, UiButton],
  selector: 'ui-aplication-access-card',
  styleUrl: './aplication-access-card.scss',
  templateUrl: './aplication-access-card.html',
})
export class UiAplicationAccessCard {
  readonly img = input.required<UiAplicationAccessCardProps['img']>();
  readonly project = input.required<UiAplicationAccessCardProps['project']>();
}
