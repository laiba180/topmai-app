import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ModalbusquedaavanzadaPage } from './modalbusquedaavanzada.page';

describe('ModalbusquedaavanzadaPage', () => {
  let component: ModalbusquedaavanzadaPage;
  let fixture: ComponentFixture<ModalbusquedaavanzadaPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ModalbusquedaavanzadaPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ModalbusquedaavanzadaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
