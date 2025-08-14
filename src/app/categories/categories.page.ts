import { Component, OnInit } from '@angular/core';
import { PublicationService } from '../services/publication.service';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { UtilService } from '../services/util.service';
import { PaginatedApiResponse } from '../models/api-response.model';

import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss'],
})
export class CategoriesPage implements OnInit {
  allCategorys: any;
  items: any;
  myInput: any;

  searchPlaceholder: string = '';

  constructor(
    private publicationService: PublicationService,
    private location: Location,
    private router: Router,
    private util: UtilService,
    private translate: TranslateService
  ) {
    this.translate.onLangChange.subscribe(() => {
      this.translateCategories();
    });

    this.translate.get('BUSCAR').subscribe((translatedText: string) => {
      this.searchPlaceholder = translatedText;
    });

    // Escuchar cambios de idioma
    this.translate.onLangChange.subscribe(() => {
      this.translate.get('BUSCAR').subscribe((translatedText: string) => {
        this.searchPlaceholder = translatedText;
      });
    });
  }

  ngOnInit() {
    this.getAllCategory();
  }

  getAllCategory() {
    this.publicationService
      .getAllCategory(1,26)
      .then((res: PaginatedApiResponse<any>) => {
        console.log('categoryiez', res);
        //this.allCategorys = res.data.filter((r) => r.Deleted !== true);

        this.allCategorys = res.data
        .filter((r) => r.Deleted !== true)
        .map((category: any) => ({
          ...category,
          Name: `${category.Name}`, // Clave de traducción
          translatedName: '', // Aquí almacenaremos el valor traducido
        }));

        this.items = this.allCategorys;

        // Traducir los nombres de las categorías
        this.translateCategories()
      })
      .catch((error: any) => {
        console.log(error);
        if (error.error) {
          if (error.statusText === 'Unknown Error') {
            this.util.presentToast(
              'Error de conexión , intentando conectar nuevamente .. '
            );
            setTimeout(() => {
              this.getAllCategory();
            }, 10000);
          } else {
            if (error.error === 'Las credenciales no son válidas') {
              this.util.presentToast(
                'Los credenciales de login no son válidas , cierre sesión e inicie nuevamente para utilizar las funciones de topmai'
              );
            }
          }
        }
      });
  }


  translateCategories() {
    this.items.forEach((category: any) => {
      // Traducir el nombre y almacenarlo en translatedName
      this.translate.get(category.Name).subscribe((translatedName: string) => {
        category.translatedName = translatedName;
      });
    });
  
    // Forzar la actualización de la vista
    this.items = [...this.items];
  }


  onInput(ev: any) {
    this.items = this.allCategorys;
    const val = ev.target.value;

    if (val && val.trim() !== '') {
      this.items = this.items.filter(
        (item) => item.Name.toLowerCase().indexOf(val.toLowerCase()) > -1
      );
    }
  }

  goBack() {
    this.location.back();
  }

  selectCategory(item) {
    this.router.navigate(['/tabs/singlecategory', item]);
  }
}
