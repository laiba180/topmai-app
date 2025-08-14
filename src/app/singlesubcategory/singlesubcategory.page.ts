import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../services/api.service';
import { UtilService } from '../services/util.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-singlesubcategory',
  templateUrl: './singlesubcategory.page.html',
  styleUrls: ['./singlesubcategory.page.scss'],
})
export class SinglesubcategoryPage implements OnInit {
  traidopormodalparams: any;
  subcategoryname: any;
  cadapublicacion: any;
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private api: ApiService,
    private util: UtilService,
    private location: Location,
  ) {
    this.traidopornavparams();

  }

  async traidopornavparams() {
    this.route.params.subscribe(params => {
      this.traidopormodalparams = params;
      this.subcategoryname = params.name;
      this.util.loading2segundos('Cargando...');
      const data = {
        id: this.traidopormodalparams.Id,
        page: 2
      };
      console.log(data);
      this.api.getPublicationsBySubcategory(data).subscribe((res: any) => {
        this.util.closeLoading();
        this.cadapublicacion = res;
        // eslint-disable-next-line @typescript-eslint/prefer-for-of
        for (let j = 0; j < this.cadapublicacion.length; ++j) {
          if (this.cadapublicacion[j].Publisher) {
            if (this.cadapublicacion[j].Publisher.image) {
              this.cadapublicacion[j].imageP = this.cadapublicacion[j].Publisher.image.UrlImage;
            }
          } else {
            this.cadapublicacion[j].imageP = '';
          }
        }
        console.log('res de subcategoriesbycategoriid', res);
      }, error => {
        if (error.error) {
          if (error.statusText === 'Unknown Error') {
            this.util.presentToast('Error de conexión , intentando conectar nuevamente .. ');
            setTimeout(() => {
              this.traidopornavparams();
            }, 10000);
          } else {
            if (error.error === 'Las credenciales no son válidas') {
              this.util.presentToast('Los credenciales de login no son válidas , cierre sesión e inicie nuevamente');
            }
          }
        }
      });  //cierre de la subscripcion de subcategoriesbycategoriid
    }); //cierra la suscripcion de parametros de navegacion
  }

  ngOnInit() {
  }

  crearprimerapublicacionenestacategoria() {

    this.router.navigate(['/add-publication']);
  }

  gotoItem(id) {
    this.router.navigate([`/publication-detail/${id}`]);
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

  backtohome() {
    this.location.back();
  }

}
