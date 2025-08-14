import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { ApiService } from '../services/api.service';
import { UtilService } from '../services/util.service';
import { Location } from '@angular/common';

import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-singlecategory',
  templateUrl: './singlecategory.page.html',
  styleUrls: ['./singlecategory.page.scss'],
})
export class SinglecategoryPage implements OnInit {

  categoriesRow1consultadas: any;
  categoriesRow2consultadas: any;
  subcategoriesresponse: any;
  respuestagetPublicationsByCategory = [];
  traidopormodalparams: any;
  page = 2;

  constructor(
    private router: Router,
    private nav: NavController,
    private api: ApiService,
    private util: UtilService,
    private route: ActivatedRoute,
    private location: Location,
    private translate: TranslateService
  ) {
    this.translate.onLangChange.subscribe(() => {
      this.translateSubcategories();
      this.translateCategoryName();
    });
   }

  ngOnInit() {
    console.log("ola")
    this.route.params.subscribe(params => {
      console.log(params);
      //this.traidopormodalparams = params;

      this.traidopormodalparams = {
        ...params,
        Name: `${params.Name}`, // Clave de traducción
        translatedName: '', // Aquí almacenaremos el valor traducido
      };

      console.log(this.traidopormodalparams);

      // Traducir el nombre
      this.translateCategoryName();

      this.reconsultarcategoria(params);
    });
  }

  async reconsultarcategoria(item) {

    const data = {
      id: item.Id
    };

    console.log(data);
    this.categoriesRow1consultadas = Array();
    this.categoriesRow2consultadas = Array();

    // Traducir el texto "Cargando Categoria..."
    this.translate.get('CARGANDO').subscribe((translatedText: string) => {
      this.util.loading18segundos(translatedText); // Usar el texto traducido
    }); 
      
    await this.api.subcategoriesbycategoriid(data).subscribe(async (res: any) => {
      console.log(res);
      this.util.closeLoading();
      //this.subcategoriesresponse = res;

      this.subcategoriesresponse = res.map((item: any) => ({
        ...item,
        Name: `${item.Name}`, // Clave de traducción
        translatedName: '', // Aquí almacenaremos el valor traducido
      }));

      this.categoriesRow1consultadas = this.subcategoriesresponse
      .filter((item: any) => item.Deleted !== true)
      .filter(String);
  
      // Traducir los nombres de las subcategorías
      this.translateSubcategories();
  
      await this.getpublicationsbycategory(item);

    }, error => {
      if (error.error) {
        if (error.statusText === 'Unknown Error') {
          this.util.presentToast('Error de conexión , intentando conectar nuevamente .. ');
          setTimeout(() => {
            this.ngOnInit();
          }, 10000);
        } else {
          if (error.error === 'Las credenciales no son válidas') {
            this.util.presentToast('Los credenciales de login no son válidas , cierre sesión e inicie nuevamente');
          }
        }
      }
    });
  }


  translateSubcategories() {
    this.categoriesRow1consultadas.forEach((item: any) => {
      // Traducir el nombre y almacenarlo en translatedName
      this.translate.get(item.Name).subscribe((translatedName: string) => {
        item.translatedName = translatedName;
      });
    });
  
    // Forzar la actualización de la vista
    this.categoriesRow1consultadas = [...this.categoriesRow1consultadas];
  }

  translateCategoryName() {
    if (this.traidopormodalparams && this.traidopormodalparams.Name) {
      this.translate.get(this.traidopormodalparams.Name).subscribe((translatedName: string) => {
        this.traidopormodalparams.translatedName = translatedName;
      });
    }
  }

  async getpublicationsbycategory(item) {
    const data = { id: item.Id, page: this.page };
    await this.api.getPublicationsByCategory(data).subscribe((res: any) => {
      console.log("probando: "+res)
      console.log(res);
      this.respuestagetPublicationsByCategory = res.result;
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

  goBack() {
    this.location.back();
  }

  consultarsinglecategory(item) {
    this.router.navigate(['/tabs/singlesubcategory', item]);
  }

  gotoItem(id) {
    this.router.navigate([`/publication-detail/${id}`]);
  }

  async loadData(event) {
    this.page += 1;
    console.log(this.traidopormodalparams);
    const data = { id: this.traidopormodalparams.Id, page: this.page };
    await this.api.getPublicationsByCategory(data).subscribe((res: any) => {
      this.respuestagetPublicationsByCategory.push(...res.result);
      event.target.complete();
    });
  }
}
