import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface UiPagesProps {
  page: string;
  link: string;
}

@Component({
  imports: [RouterLink],
  selector: 'ui-dashboard-header',
  styleUrl: './dashboard-header.scss',
  templateUrl: './dashboard-header.html',
})
export class UiDashboardHeader {
  readonly pages = input.required<UiPagesProps[]>();
}
