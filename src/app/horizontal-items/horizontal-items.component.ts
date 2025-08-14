import { Component, OnInit, NgZone } from '@angular/core';
import { ApiService } from '../services/api.service';
import { UtilService } from '../services/util.service';
import { Router, ActivatedRoute } from '@angular/router';
import { GlobalEventService } from '../services/global-event.service';

@Component({
  selector: 'app-horizontal-items',
  templateUrl: './horizontal-items.component.html',
  styleUrls: ['./horizontal-items.component.scss'],
})

export class HorizontalItemsComponent implements OnInit {

  itemsVirticale: Array<any> = [];
  cargando = false;

  constructor(
    private router: Router,
    private api: ApiService,
    private util: UtilService,
    public event: GlobalEventService,
    private zone: NgZone
  ) {
    this.event.getObservable().subscribe((data) => {
      this.getProducts();
    });
  }

  ngOnInit() {
    this.getProducts();
  }

  async getProducts() {
    await this.zone.run(() => {
      const data: any = {};
      this.api.getHomePublications(data).subscribe((res: any) => {
        this.cargando = true;
        if (res.length > 0) {
          this.itemsVirticale = res;
          this.itemsVirticale.forEach(item => item.viewImage = true);
        }
      }, error => {
        if (error.statusText === 'Unknown Error') {
          this.util.presentToast('Error de conexión , intentando conectar nuevamente .. ');
          setTimeout(() => {
            this.getProducts();
          }, 10000);
        } else {
          if (error.error === 'Las credenciales no son válidas') {
            const msg = 'Credenciales de login no son válidas, cierre sesión e inicie nuevamente para utilizar las funciones de topmai';
            this.util.presentToast(msg);
          }
        }
      });
    });
  }

  detailProduct(id){
    this.router.navigate([`/publication-detail/${id}`]);
  }

  loadImage(item) {
    item.viewImage = false;
  }

  errorLoad(item) {
    item.urlPrincipalImage = 'assets/nodisponible.png';
  }

}
