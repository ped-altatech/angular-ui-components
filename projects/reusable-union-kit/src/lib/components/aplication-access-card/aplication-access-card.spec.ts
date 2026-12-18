import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiAplicationAccessCard } from './aplication-access-card';

describe('AplicationAccessCard', () => {
  let component: UiAplicationAccessCard;
  let fixture: ComponentFixture<UiAplicationAccessCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiAplicationAccessCard],
    }).compileComponents();

    fixture = TestBed.createComponent(UiAplicationAccessCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
