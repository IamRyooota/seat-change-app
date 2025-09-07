import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DecideOrder } from './decide-order';

describe('DecideOrder', () => {
  let component: DecideOrder;
  let fixture: ComponentFixture<DecideOrder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DecideOrder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DecideOrder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
