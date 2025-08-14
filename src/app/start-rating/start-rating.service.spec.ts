import { TestBed } from '@angular/core/testing';

import { StartRatingService } from './start-rating.service';

describe('StartRatingService', () => {
  let service: StartRatingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StartRatingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
