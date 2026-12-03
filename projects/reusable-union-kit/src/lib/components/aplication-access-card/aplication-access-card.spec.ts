import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AplicationAccessCard } from './aplication-access-card';

describe('AplicationAccessCard', () => {
  let component: AplicationAccessCard;
  let fixture: ComponentFixture<AplicationAccessCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AplicationAccessCard]
    })
      .compileComponents();

    fixture = TestBed.createComponent(AplicationAccessCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
