import { Component, OnInit, ViewChild, OnDestroy, NgZone, Output, EventEmitter } from '@angular/core';
import { ModalController, IonInfiniteScroll } from '@ionic/angular';
import { ApiService } from '../services/api.service';
import { UtilService } from '../services/util.service';
import { GlobalEventService } from '../services/global-event.service';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-virtical-items',
  templateUrl: './virtical-items.component.html',
  styleUrls: ['./virtical-items.component.scss'],
})
export class VirticalItemsComponent implements OnInit {
  @Output() scrollUpdate: EventEmitter<boolean> = new EventEmitter<boolean>();

  @ViewChild(IonInfiniteScroll) infiniteScroll: IonInfiniteScroll;
  itemsVirticale: Array<any> = [];
  publications: Array<any> = [];
  cargando = false;
  band = 2;
  viewImage = true;
  envioGratisText: string = '';
  envioText: string = '';
  private langChangeSubscription: Subscription;
  constructor(
    public modalController: ModalController,
    private router: Router,
    private api: ApiService,
    private util: UtilService,
    public event: GlobalEventService,
    private zone: NgZone,
    private translate: TranslateService,
  ) {

    this.event.getObservable().subscribe((data) => {
      this.band = 2;
      this.getPublications();
    });
  }

  ngOnInit() {
    this.getPublications();
     // Obtener la traducción inicial
     this.updateTranslations();

     // Suscribirse a cambios de idioma
     this.langChangeSubscription = this.translate.onLangChange.subscribe(() => {
       this.updateTranslations(); // Actualizar traducciones cuando cambie el idioma
     });
  }
  updateTranslations() {
    this.translate.get('ENVIO_GRATIS').subscribe((translatedText: string) => {
      this.envioGratisText = translatedText; // Asignar el texto traducido a la variable
    });

    this.translate.get('ENVIO').subscribe((translatedText: string) => {
      this.envioText = translatedText; // Asignar el texto traducido a la variable
    });
  }
  ngOnDestroy() {
    // Cancelar la suscripción al destruir el componente para evitar fugas de memoria
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }
  getPublications() {
    this.zone.run(() => {
      this.cargando = false;
      this.api.getAllPublications(0).subscribe((res: any) => {

        console.log(res);
        this.cargando = true;

        this.publications = res;

        this.scrollUpdate.emit(true);
      }, error => {
        if (error.error) {
          if (error.statusText === 'Unknown Error') {
            this.util.presentToast('Error de conexión , intentando conectar nuevamente .. ');
            setTimeout(() => {
              this.getPublications();
            }, 5000);
          } else {
            if (error.error === 'Las credenciales no son válidas') {
              this.util.presentToast('Credenciales de login no son válidas, cierre sesión e inicie nuevamente');
            }
          }
        }
      });
    });
  }

  async loadData(event) {

    this.zone.run(() => {
      this.cargando = false;
      this.api.getAllPublications(this.band).subscribe((res: any) => {
        this.cargando = true;
        this.publications = this.publications.concat(res);
        this.publications.forEach(item => item.viewImage = true);
        event.target.complete();
        this.band = this.band + 1;
        this.scrollUpdate.emit(true);
      }, error => {
        if (error.error) {
          if (error.statusText === 'Unknown Error') {
            this.util.presentToast('Error de conexión , intentando conectar nuevamente .. ');
            setTimeout(() => {
              this.loadData(event);
            }, 5000);
          } else {
            if (error.error === 'Las credenciales no son válidas') {
              this.util.presentToast('Credenciales de login no son válidas, cierre sesión e inicie nuevamente');
            }
          }
        }
      });
    });
  }

  getClass(i) {
    if (i === 0) {
      { return 'left-col first-row'; }
    }
    else if (i === 1) {
      { return 'right-col first-row'; }
    }
    else if (i % 2 === 0) { return 'left-col'; }
    else { return 'right-col'; }
  }

  async openSellerProfileModel(id: string) {
    await this.router.navigate([`/publication-detail/${id}`]);
  }
  


  loadImage(item) {
    item.viewImage = false;
  }

  errorLoad(item) {
    item.urlPrincipalImage = 'assets/nodisponible.png';
  }
  traducirCondicion(condition: string): string {
    switch (condition) {
      case 'Nuevo':
        return this.translate.instant('NUEVO');
      case 'Usado':
        return this.translate.instant('USADO');
      case 'Restaurado':
        return this.translate.instant('RESTAURADO');
      default:
        return condition; // Si no hay traducción, devuelve el valor original
    }
  }

  getConditionTranslation(condition: string): string {
    switch (condition) {
      case 'Nuevo':
        return this.translate.instant('NUEVO');
      case 'Usado':
        return this.translate.instant('USADO');
      case 'Restaurado':
        return this.translate.instant('RESTAURADO');
      default:
        return condition; // Si no hay traducción, devuelve el valor original
    }
  }



}
