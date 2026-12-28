import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiDashboardHeader } from './dashboard-header';

describe('UiDashboardHeader', () => {
  let component: UiDashboardHeader;
  let fixture: ComponentFixture<UiDashboardHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiDashboardHeader],
    }).compileComponents();

    fixture = TestBed.createComponent(UiDashboardHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
