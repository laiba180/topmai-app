import { ImageService } from '../services/profile/image.service';
import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { PublicationService } from '../services/publication.service';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ActionSheetController,
  AlertController,
  LoadingController,
  NavController,
} from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { DomSanitizer } from '@angular/platform-browser';
import { Image } from '../models/image.model';
import { UtilService } from '../services/util.service';
import { GlobalEventService } from '../services/global-event.service';
import { PaginatedApiResponse } from '../models/api-response.model';
import { ToastController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-add-publication',
  templateUrl: './add-publication.page.html',
  styleUrls: ['./add-publication.page.scss'],
})
export class AddPublicationPage implements OnInit {
  precioEnvioPlaceholder: string = '';
  precioProductoPlaceholder: string = '';
  tituloPlaceholder: string = '';
  descripcionPlaceholder: string = '';
  seleccionaPlaceholder: string = '';

  // imagenIteracion: number;
  isChecked = false;
  allCategorys: any = [];
  allSubCategorys: any = [];
  // nameIcon = '';
  categorySelcted: any = [];
  subcategorySelected: any = [];
  weights: string[] = [];
  currency = 'ef7deaba-a0cf-442c-96c1-94298261c210';
  currencies: any = [];
  next = false;
  loading = false;
  title = '';
  categoryName = '';
  description = '';
  titleProduct = '';
  subcategory = '';
  statusProduct = '';
  hashtags = '';
  envio = false;
  envioInt = false;
  envioIntBarco = false;
  priceEnv: number;
  price: number = null;
  weight = '';
  currencyId: number;
  idPub = '';
  arrayPhotos: any = [];
  photos: any = [];
  url: any = null;
  meet = false;
  pickup = false;
  envioNacional= true;
  num: any = [
    { select: false, index: 0 },
    { select: false, index: 1 },
    { select: false, index: 2 },
    { select: false, index: 3 },
    { select: false, index: 4 },
    { select: false, index: 5 },
    { select: false, index: 6 },
    { select: false, index: 7 },
    { select: false, index: 8 },
    { select: false, index: 9 },
  ];
  // cont = 0;

  iduser = localStorage.getItem('uid');
  id: any;
  actionSheet: any;
  loadingSave: any;
  atributes: any = [];
  atributesValue: any = [];
  attibutesEdit: any = [];
  showstatus = false;
  offerSeller = false;
  refreshed = true;

  // photosEdit: Array<any> = [];

  constructor(
    private location: Location,
    private publicationService: PublicationService,
    private router: Router,
    private activateRoute: ActivatedRoute,
    public loadingController: LoadingController,
    private sanitizer: DomSanitizer,
    private imageService: ImageService,
    private util: UtilService,
    private nav: NavController,
    public event: GlobalEventService,
    private actionSheetController: ActionSheetController,
    private alertController: AlertController,
    private toastController: ToastController,
    private translate: TranslateService

  ) { 
    this.translate.onLangChange.subscribe(() => {
      this.translate.get('SELECCIONE_CATE').subscribe((translatedText: string) => {
        this.title = translatedText; // Actualizar el texto traducido
      });
    });

    this.translate.onLangChange.subscribe(() => {
      this.translateCategories();
      this.translateSubcategories();
      if (this.categorySelcted) {
        this.translate.get(this.categorySelcted.name).subscribe((translatedName: string) => {
          this.categoryName = translatedName; // Actualizar el texto traducido
        });
      }
      if (this.atributes) {
        this.translateAttributes(); // Traducir los atributos nuevamente
      }
    });

    this.translate.onLangChange.subscribe(() => {
      this.translate.get('PUBLICATION_DETAILS').subscribe((translatedText: string) => {
        this.title = translatedText; // Actualizar el texto traducido
      });
    });


    // Traducir los placeholders
    this.translate.get('PRECIO_ENVIO_PLACEHOLDER').subscribe((translatedText: string) => {
      this.precioEnvioPlaceholder = translatedText;
    });

    this.translate.get('PRECIO_PRODUCTO_PLACEHOLDER').subscribe((translatedText: string) => {
      this.precioProductoPlaceholder = translatedText;
    });

    this.translate.get('TITULO_PLACEHOLDER').subscribe((translatedText: string) => {
      this.tituloPlaceholder = translatedText;
    });

    this.translate.get('DESCRIPCION_PLACEHOLDER').subscribe((translatedText: string) => {
      this.descripcionPlaceholder = translatedText;
    });

    this.translate.get('SELECCIONA').subscribe((translatedText: string) => {
      this.seleccionaPlaceholder = translatedText;
    });
    // Escuchar cambios de idioma
    this.translate.onLangChange.subscribe(() => {
      this.translate.get('PRECIO_ENVIO_PLACEHOLDER').subscribe((translatedText: string) => {
        this.precioEnvioPlaceholder = translatedText;
      });

      this.translate.get('PRECIO_PRODUCTO_PLACEHOLDER').subscribe((translatedText: string) => {
        this.precioProductoPlaceholder = translatedText;
      });

      this.translate.get('TITULO_PLACEHOLDER').subscribe((translatedText: string) => {
        this.tituloPlaceholder = translatedText;
      });

      this.translate.get('DESCRIPCION_PLACEHOLDER').subscribe((translatedText: string) => {
        this.descripcionPlaceholder = translatedText;
      });

      this.translate.get('SELECCIONA').subscribe((translatedText: string) => {
        this.seleccionaPlaceholder = translatedText;
      });
    });


  }

  onChangeSelectPortada(iteracionImage: number) { }

  onChangeUnselectPortada(event: any) { }
  async showInfo(method: string, message: string) {
    const toast = await this.toastController.create({
      header: method,
      message: message,
      duration: 4000,
      position: 'bottom',
      color: 'primary',
    });
    await toast.present();
  }
  async showDefaultInfo() {
    const toast = await this.toastController.create({
      header: this.translate.instant('INFORMACION'),
      message: this.translate.instant('MENSAJE_METODO_ENTREGA'),
      duration: 5000,
      position: 'bottom',
      color: 'primary',
    });
    await toast.present();
  }

  ngOnInit() {
    this.translate.get('SELECCIONE_CATE').subscribe((translatedText: string) => {
      this.title = translatedText; // Asignar el texto traducido a la variable title
    });


    this.publicationService.getAllCurrency().subscribe(
      (res: any) => {
        this.currencies = res;
        console.log(res);
      },
      (err: any) => {
        console.log(err);
      }
    );
    this.id = this.activateRoute.snapshot.params.id;
    this.getAllCategory();
    this.getAllWeights();

    // esto es para regresar cuando se quiera editar una publicacion
    if (this.id !== undefined) {
      console.log('si hay id ', this.id);
      this.publicationService.getPublication1(this.id).subscribe((res) => {
        console.log(res);
        this.next = true;
        this.titleProduct = res.Name;
        this.description = res.Description;
        this.price = res.Price;
        this.subcategory = res.SubcategoryId;
        this.subcategorySelected.push(res.Subcategory);
        this.categoryName = res.Subcategory.Category.Name;
        this.categorySelcted.push(res.Subcategory.Category);
        this.title = this.translate.instant('EDITAR_PUBLICACION');
        this.statusProduct = res.Condition;
        this.currency = res.CurrencyId;
        this.envio = res.HasFreeShippment;
        this.envioInt = res.HasInternationalShipping;
        this.offerSeller = res.ReceiveOffers;
        this.meet = res.HasPersonalDelivery;
        this.pickup = res.HasPickup;
        this.priceEnv = res.ShippmentPrice;
        this.weight = res.Weight;
        const newCategories = {
          id: res.Subcategory.Category.Id,
          name: res.Subcategory.Category.Name,
          description: res.Subcategory.Category.Description,
          urlImage: res.Subcategory.Category.UrlImage,
          iconName: res.Subcategory.Category.IconName,
          index: res.Subcategory.Category.Index,
          deleted: res.Subcategory.Category.Deleted,
        };
        this.selectCategory(newCategories);
        console.log("aqui estoy");

        console.log(res.PublicationImages);
        console.log(res.PublicationAttributes);

        console.log(this.num);
        console.log(this.photos);
        console.log(this.arrayPhotos);
        console.log(this.attibutesEdit);

        console.log("aqui estoy");

        for (let i = 0; i < res.PublicationImages.length; i++) {
          this.num[i].select = true;
          this.photos[i] = res.PublicationImages[i].Image.UrlImage;

          this.arrayPhotos[i] = res.PublicationImages[i].Image.Id;
        }
        console.log(this.photos);
        if (res.PublicationAttributes.length > 0) {
          this.attibutesEdit = res.PublicationAttributes;
        }
      });
    }
  }
  onChange(event: any, option: string): void {
    // Actualizar el estado de la opción seleccionada
    this[option] = event.detail.checked;
  
    if (option === 'envioNacional') {
      if (this.envioNacional) {
        // Permitir combinación con envio
        this.envioIntBarco = false;
        this.envioInt = false;
        this.meet = false; // Desactivar meet si envioNacional está activa
        this.pickup = false;
      }
    } else if (option === 'envioIntBarco') {
      if (this.envioIntBarco) {
        // Permitir combinación solo con envio
        this.envioInt = false;
        this.envioNacional = false;
        this.meet = false;
        this.pickup = false;
      }
    } else if (option === 'envioInt') {
      if (this.envioInt) {
        // Permitir combinación solo con envio
        this.envioIntBarco = false;
        this.envioNacional = false;
        this.meet = false;
        this.pickup = false;
      }
    } else if (option === 'envio') {
      if (this.envio) {
        // Permitir combinación con envioIntBarco, envioInt o envioNacional, pero no varias a la vez
        if (this.envioIntBarco) {
          this.envioInt = false;
        } else if (this.envioInt) {
          this.envioIntBarco = false;
        }
        this.meet = false;
        this.pickup = false;
      }
      // Al desactivar envio, no desactivar envioInt, envioIntBarco o envioNacional si están activados
    } else if (option === 'meet') {
      if (this.meet) {
        // Si meet está activado, desactivar envioNacional
        this.envioNacional = false;
        this.envioIntBarco = false;
        this.envioInt = false;
        this.envio = false;
        this.pickup = false;
      }
    } else {
      // Si selecciona cualquier otra opción, desactivar todas las demás
      this.meet = option === 'meet' ? event.detail.checked : false;
      this.pickup = option === 'pickup' ? event.detail.checked : false;
      this.envioNacional = false;
      this.envioIntBarco = false;
      this.envioInt = false;
      this.envio = false;
    }
  }
  
  
  


  changePrice() {
    if (this.price) {
      if (this.price.toString().length > 8) {
        this.presentAlertPerfil();
      }
    }
  }

  async goBack() {
    if (!this.next) {
      this.location.back(); // este si es el verdadero para atrás
      console.log('para atras de verdad');
    } else {
      // esta parte de mostrar el cargando no debería ir acá

      const translatedMessage = await this.translate.get('LOADING').toPromise();

      const loading = await this.loadingController.create({
        mode: 'ios',
        message: translatedMessage,
        duration: 500,
      });
      await loading.present();
      const { role, data } = await loading.onDidDismiss();
      console.log('para el primer paso..');
    }

    this.categorySelcted = [];
    this.title = this.translate.instant('SELECCIONE_UNA_CATEGORIA'); 
    this.next = false;
    this.titleProduct = '';
    this.price = null;
    this.description = '';
    this.subcategorySelected = [];
    this.weight = '';
    this.statusProduct = '';
    this.photos = [];
    this.arrayPhotos = [];
    this.envio = true;
    this.envioInt = true;
    this.offerSeller = true;
    this.hashtags = '';
    this.priceEnv = null;
    this.weight = '';
    this.url = null;
    this.showstatus = false;
    this.num = [
      { select: false, index: 0 },
      { select: false, index: 1 },
      { select: false, index: 2 },
      { select: false, index: 3 },
      { select: false, index: 4 },
      { select: false, index: 5 },
      { select: false, index: 6 },
      { select: false, index: 7 },
      { select: false, index: 8 },
      { select: false, index: 9 },
    ];
  }

  goNext(category: any) {
    this.loading = true;
    this.router.navigate(['/add-publication']);
    this.loading = false;
  }

  getAllWeights() {
    // ¿para qué yo copio el contenido de w en this.weights?
    const w = [
      '0-9 Kg',
      '10-19 Kg',
      '20-29 Kg',
      '30-39 Kg',
      '40-49 Kg',
      '50-59 Kg',
      '60-69 Kg',
      '70-79 Kg',
      '80-89 Kg',
      '90-99 Kg',
    ];
    for (const element of w) {
      this.weights.push(element);
    }
  }

  getAllCurrency() {
    this.publicationService.getAllCurrency().subscribe(
      (res: any) => {
        console.log(res);
        this.currency = res;
      },
      (err: any) => {
        console.log(err);
      },
      () => { }
    );
  }

  getAllCategory() {
    this.allCategorys = JSON.parse(localStorage.getItem('categories'));

    if (this.allCategorys == null) {
      this.loading = true;
      this.publicationService
        .getAllCategory()
        .then((res: PaginatedApiResponse<any>) => {
          console.log("aaaaa");

          console.log(res);
          console.log("aaaaa");
          const newCategories = res?.data?.map((item: any) => ({
            id: item.Id,
            //name: item.Name,
            name: `${item.Name}`, // Clave de traducción
            translatedName: '',
            description: item.Description,
            urlImage: item.UrlImage,
            iconName: item.IconName,
            index: item.Index,
            deleted: item.Deleted,
            atributes: item.Atributes,
            subcategories: item.Subcategories,
            page: 1,
            publications: [],
          })) || [];
          this.allCategorys = newCategories.filter((r) => r.deleted !== true);
          this.loading = false;

          this.translateCategories();
        })
        .catch((err: any) => {
          //console.log(err);
          this.loading = false;
        });
    } else {
      // Si ya hay datos en localStorage, traducir los nombres
      this.translateCategories();
    }
  }


  translateCategories() {
    this.allCategorys.forEach((category: any) => {
      // Traducir el nombre y almacenarlo en translatedName
      this.translate.get(category.name).subscribe((translatedName: string) => {
        category.translatedName = translatedName;
      });
    });
  
    // Forzar la actualización de la vista
    this.allCategorys = [...this.allCategorys];
  }

  getAtributes(id) { 
    const data = {
      id,
    };
    this.publicationService.getAtributes(data).subscribe(
      (res: any) => {
        //this.atributes = res;
        console.log("Atributos obtenidos de la API:", res);

        this.atributes = res.map((attr: any) => ({
          ...attr,
          Name: attr.Name.toUpperCase().replace(/ /g, '_'), // Convertir a clave de traducción
          translatedName: '', // Aquí almacenaremos el valor traducido
        }));
  
        console.log("Atributos transformados:", this.atributes);

        this.translateAttributes();

        if (this.attibutesEdit.length > 0) {
          for (const element of this.attibutesEdit) {
            for (let j = 0; j < this.atributes.length; ++j) {
              if (element.AttributeId === this.atributes[j].Id) {
                this.atributesValue[j] = element.Value;
              }
            }
          }
        }
      },
      (err: any) => {
        console.log(err);
      },
      () => { }
    );
  }

  translateAttributes() {
  this.atributes.forEach((attr: any) => {
    // Traducir el nombre y almacenarlo en translatedName
    this.translate.get(attr.Name).subscribe(
      (translatedName: string) => {
        attr.translatedName = translatedName;
      },
      (err) => {
        console.error(`Error al traducir ${attr.Name}:`, err);
      }
    );
  });

  // Forzar la actualización de la vista
  this.atributes = [...this.atributes];
}


  async selectCategory(category: any) {
    const uid = localStorage.getItem('uid');
    if (uid == null || uid === 'undefined' || uid === 'false') {
      void this.router.navigate(['authentication']);
    } else {
      const translatedMessage = await this.translate.get('CARGANDO_').toPromise();

      const loading = await this.loadingController.create({
        mode: 'ios',
        message: translatedMessage,
        duration: 500,
      });

      if (category !== undefined) {
        console.log("debug");

        console.log(category);
        console.log("debug");
        //this.categorySelcted = category
        this.categorySelcted = {
          ...category,
          name: `${category.name}`,
          translatedName: '', // Aquí almacenaremos el valor traducido
        };


        console.log(this.categorySelcted);
        this.next = true;
        this.translate.get('PUBLICATION_DETAILS').subscribe((translatedText: string) => {
          this.title = translatedText; // Asignar el texto traducido a this.title
        });

        //this.categoryName = this.categorySelcted.name;
        this.translate.get(this.categorySelcted.name).subscribe((translatedName: string) => {
          this.categoryName = translatedName; 
        });

        this.getAllSubcategoys(this.categorySelcted.id);
        this.getAtributes(this.categorySelcted.id);
        this.showstatus = false;
        if (
          this.categorySelcted.id === '4eccab37-c38c-485f-920b-1c6c0c559ce8' ||
          this.categorySelcted.id === 'b71f5a38-4b97-4e63-ab1b-dabb94eca366' ||
          this.categorySelcted.id === '3fc4aedf-8059-4ac6-bb1c-e1816791ffd1' ||
          this.categorySelcted.id === '6db9a349-800a-44cc-bbd8-0b615f96858d' ||
          this.categorySelcted.id === '1e9e5efd-52c7-406c-87d4-ee507c2f4fcc'
        ) {
          this.showstatus = true;
        }
      }
      await loading.present();
      const { role, data } = await loading.onDidDismiss();
    }
  }

  getAllSubcategoys(id: string) {
    this.publicationService.getAllSubCategoryByCategory(id).subscribe(
      (res: any) => {
        this.allSubCategorys = res.map((subcategory: any) => ({
          ...subcategory,
          Name: `${subcategory.Name}`, // Clave de traducción
          translatedName: '', // Aquí almacenaremos el valor traducido
        }));

        console.log("sub");
        console.log(res);

        console.log("sub");

        //this.allSubCategorys = res;
        this.translateSubcategories();
      },
      (err: any) => {
        console.log(err);
      },
      () => { }
    );
  }

  translateSubcategories() {
    this.allSubCategorys.forEach((subcategory: any) => {
      // Traducir el nombre y almacenarlo en translatedName
      this.translate.get(subcategory.Name).subscribe((translatedName: string) => {
        subcategory.translatedName = translatedName;
      });
    });
  
    // Forzar la actualización de la vista
    this.allSubCategorys = [...this.allSubCategorys];
  }
  
  changeDeliveredDate() {
    console.log('entro');
    this.refreshed = false;
    setTimeout(() => {
      this.refreshed = true;
    });
  }

  async presentActionSheet(index) {
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: this.translate.instant('ELIMINAR'),
          handler: () => {
            console.log('Delete clicked');
            this.deleteImage(index);
          },
        },
        {
          text: this.translate.instant('CANCELAR'), 
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          },
        },
      ],
    });
    await this.actionSheet.present();

    const { role } = await this.actionSheet.onDidDismiss();
    console.log('onDidDismiss resolved with role', role);
  }

  deleteImage(index: number) {
    console.log(`\n➡️ Eliminando imagen en índice: ${index}`);
  
    if (index < 0 || index >= this.arrayPhotos.length) {
      console.log("❌ Índice fuera de rango, no se elimina nada.");
      return;
    }
  
    // Imprimir tamaños antes de eliminar
    console.log("📌 Tamaños antes de eliminar:");
    console.log(`this.arrayPhotos.length = ${this.arrayPhotos.length}`);
    console.log(`this.photos.length = ${this.photos.length}`);
    console.log(`this.num.length = ${this.num.length}`);
  
    // Eliminar la imagen de los arrays locales (NO DEL BACKEND)
    this.arrayPhotos.splice(index, 1);
    this.photos.splice(index, 1);
    this.num.splice(index, 1);
  
    // 🔄 **Reordenar imágenes (moverlas a la izquierda)**
    this.num.forEach((item, i) => {
      item.index = i;
    });
  
    // 🟢 **Mantener siempre 10 casillas**
    while (this.num.length < 10) {
      this.num.push({ index: this.num.length, select: false });
    }
    while (this.photos.length < 10) {
      this.photos.push(null);
    }
  
    console.log("📌 Tamaños después de eliminar:");
    console.log(`this.arrayPhotos.length = ${this.arrayPhotos.length}`);
    console.log(`this.photos.length = ${this.photos.length}`);
    console.log(`this.num.length = ${this.num.length}`);
  }
  
  
  

  submit() {
    if (this.showstatus) {
      if (
        this.titleProduct !== '' &&
        this.description !== '' &&
        this.subcategory !== '' &&
        this.price != null
      ) {
        if (this.photos.length > 0) {
          this.sendInfo();
        } else {
          this.util.presentToast(this.translate.instant('DEBE_AGREGAR_IMAGEN'));
        }
      } else {
        this.util.presentToast(this.translate.instant('DEBE_COMPLETAR_CAMPOS'));
      }
    } else {
      if (
        this.titleProduct !== '' &&
        this.description !== '' &&
        this.subcategory !== '' &&
        this.statusProduct !== '' &&
        this.price != null
      ) {
        if (this.photos.length > 0|| !this.photos) {
          this.sendInfo();
        } else {
          this.util.presentToast(this.translate.instant('DEBE_AGREGAR_IMAGEN'));
        }
      } else {
        this.util.presentToast(this.translate.instant('DEBE_COMPLETAR_CAMPOS'));
      }
    }
  }

  async sendInfo() {
    if (this.categorySelcted.name === 'Servicio') {
      this.meet = true;
    }
    const dataPublication: any = {
      name: this.titleProduct,
      price: this.price,
      publisherId: this.iduser,
      description: this.description,
      subcategoryId: this.subcategory,
      currencyId: this.currency,
      condition: this.statusProduct,
      hasPickup: this.pickup,
      hasPersonalDelivery: this.meet,
      hasFreeShippment: this.envio,
      hasInternationalShipping: this.envioInt,
      shippmentPrice: this.priceEnv,
      receiveOffers: this.offerSeller,
      weight: this.weight,
      deleted: false,
    };

    if (!this.meet && !this.envioInt && !this.envioIntBarco && !this.envioNacional) {
      this.util.presentToast(this.translate.instant('PUBLICACION_ENTREGA'));
      this.envioNacional=true;
    } else {
      // editar una publicacion
      if (this.id !== null && this.id !== undefined) {
        dataPublication.Id = this.id;
        this.loadingSave = await this.loadingController.create({
          mode: 'ios',
          message: this.translate.instant('EDITANDO_PUBLICACION'),
        });
        console.log(dataPublication);
        this.publicationService.editPublication(dataPublication).subscribe(
          (res: any) => {
            this.idPub = res.value;
            console.log("sospechoso");
            console.log(this.atributesValue);
            console.log(this.atributes);
            console.log("sospechoso");

            if (this.atributesValue.length > 0) {
              for (let index = 0; index < this.atributesValue.length; index++) {
                if (this.atributesValue[index]) {
                  const data = {
                    publicationId: this.idPub,
                    attributeId: this.atributes[index].Id,
                    value: this.atributesValue[index],
                  };
                  this.publicationService.setAtributes(data).subscribe(
                    () => {
                      if (index === this.atributesValue.length - 1) {
                        //this.removePhotos(this.idPub);
                      }
                    },
                    (err: any) => {
                      this.util.presentToast(err.error.error);
                    }
                  );
                }
              }
            } else {
              //this.removePhotos(res);
            }

            this.removeDeletedPhotos().then(() => {
              this.editPhotos(this.idPub);
              this.util.presentToast("Publicación editada con éxito");
            });
            this.util.presentToast("Publicación editada con exito");

          },
          (err: any) => {
            console.log(err);

            if (err.status === 400) {
              console.log(err);
              this.loadingSave.dismiss();
              if (err.error.error.includes('Debe completar su perfil')) {
                this.util.presentAlertPerfil();
              }
              if (err.status === 401) {
                const msg = this.translate.instant('CREDENCIALES_NO_VALIDAS'); 
                this.util.presentToast(msg);
              } else {
                this.util.presentToast(err.error.error);
              }
            } else {
              this.util.presentToast(err.error.error);
            }
          }
        );
      } else {
        // una publicacion nueva
        this.loadingSave = await this.loadingController.create({
          mode: 'ios',
          message: this.translate.instant('SUBIENDO_PUBLICACION'), 
        });
        await this.loadingSave.present();
        console.log(dataPublication);
        this.publicationService.submitPublication(dataPublication).subscribe(
          async (res: any) => {
            this.idPub = res;
            console.log(this.idPub);

            if (this.atributesValue.length > 0) {
              for (let index = 0; index < this.atributesValue.length; index++) {
                if (this.atributesValue[index]) {
                  const data = {
                    publicationId: this.idPub,
                    attributeId: this.atributes[index].Id,
                    value: this.atributesValue[index],
                  };
                  console.log("data");
                  console.log(this.atributes);
                  console.log(this.atributesValue);

                  console.log(data);
                  console.log("data");

                  this.publicationService.setAtributes(data).subscribe(
                    () => {
                      if (index === this.atributesValue.length - 1) {
                        this.sendPhotos(this.idPub);
                      }
                    },
                    (err: any) => {
                      this.util.presentToast(err.error.error);
                    }
                  );
                }
              }
            } else {
              await this.sendPhotos(res);
              this.util.presentToast(this.translate.instant('PUBLICACION_SUBIDA_EXITO'));
            }
          },
          (err: any) => {
            if (err.status === 400) {
              this.loadingSave.dismiss();
              if (err.error.error.includes('Debe completar su perfil')) {
                this.util.presentAlertPerfil();
              } else if (err.status === 401) {
                const msg = this.translate.instant('CREDENCIALES_NO_VALIDAS');
                this.util.presentToast(msg);
              } else {
                this.util.presentToast(err.error.error);
              }
            } else {
              this.util.presentToast(err.error.error);
            }
          }
        );
      }
    }
  }

  async takePicture(event, index: number) {
    const lit = 10 - this.arrayPhotos.length;

    let position = index;

    this.actionSheet.dismiss();

    if (event.target.files.length > lit && lit > 0) {
 
      const message = this.translate.instant('PUEDES_AGREGAR_MAXIMO_IMAGENES', { lit: lit }); // Traducir y reemplazar {{lit}}
      this.util.presentToast(message);
      event.preventDefault();
    }

    const files = Array.from(event.target.files).map((file) => {
      const reader = new FileReader();

      return new Promise((resolve) => {
        reader.onload = () => resolve(reader.result);
        const filen: any = file;
        reader.readAsDataURL(filen);
      });
    });

    const res = await Promise.all(files);

    if (res) {
      if (res.length > 10) {
        for (let i = 0; i < 10; ++i) {
          this.arrayPhotos[position] = event.target.files[i] as File;
          this.photos[position] = res[i];
          this.num[position].select = true;
          position = position + 1;
        }
      } else {
        for (let i = 0; i < res.length; ++i) {
          this.arrayPhotos[position] = event.target.files[i] as File;
          this.photos[position] = res[i];
          this.num[position].select = true;
          position = position + 1;
        }
      }
    }
    console.log(this.arrayPhotos);
  }

  async takeCamera(event, index: number) {
    const image = await Camera.getPhoto({
      quality: 60,
      allowEditing: false,
      source: CameraSource.Camera,
      resultType: CameraResultType.Base64,
    });

    const imageUrl =
      'data:image/' + image.format + ';base64,' + image.base64String;

    const imageServe = this.util.readAsBase64(image);

    this.arrayPhotos[index] = imageServe;
    this.photos[index] = imageUrl;
    this.num[index].select = true;
  }

  /*sendPhotos(idPublicacion: string) {
    console.log("aqui estoy2");

    console.log(this.num);
    console.log(this.photos);
    console.log(this.arrayPhotos);
    console.log(this.attibutesEdit);

    console.log("aqui estoy2");
    if (this.arrayPhotos.length > 0) {
      for (let index = 0; index < this.arrayPhotos.length; index++) {
        if (this.arrayPhotos[index] != null) {
          const file = this.arrayPhotos[index];
          this.imageService.generateUrl(file).subscribe(
            (x) => {
              console.log("aqui");
              console.log(x);
              console.log("aqui");

              const image = new Image();
              image.urlImage = x.value.urlImage;
              if (index === 0) {
                const data = {
                  Id: idPublicacion,
                  urlPrincipalImage: image.urlImage,
                  publisherId: this.iduser,
                };
                console.log("aqui");
                console.log(data);
                console.log("aqui");
                this.publicationService.addurlPrincipalImage(data).subscribe(
                  (res: any) => {
                    console.log("aqui");
                    console.log(res);
                    console.log("aqui");
                    console.log(res, 'Imagen portada agg con exito');
                  },
                  (err: any) => {
                    console.log(err);
                  },
                  () => { }
                );
              }
              this.imageService
                .createimage(image.urlImage)
                .then((i) => {
                  console.log("aqui");
                  console.log(i);
                  console.log("aqui");
                  const idImage = i.value;
                  const data = {
                    idImage: i.value,
                    idPublication: idPublicacion,
                    number: index,
                  };

                  this.categorySelcted = [];
                  this.titleProduct = '';
                  this.price = null;
                  this.description = '';
                  this.subcategorySelected = [];
                  this.weight = '';
                  this.statusProduct = '';
                  this.photos = [];
                  this.arrayPhotos = [];
                  this.envio = false;
                  this.envioInt = false;
                  this.hashtags = '';
                  this.priceEnv = null;
                  this.offerSeller = false;
                  this.weight = '';
                  this.num = [
                    { select: false, index: 0 },
                    { select: false, index: 1 },
                    { select: false, index: 2 },
                    { select: false, index: 3 },
                    { select: false, index: 4 },
                    { select: false, index: 5 },
                    { select: false, index: 6 },
                    { select: false, index: 7 },
                    { select: false, index: 8 },
                    { select: false, index: 9 },
                  ];
                  console.log("aqui");
                  console.log(data);
                  console.log("aqui");
                  this.publicationService.addImageToPublication(data).subscribe(
                    (res) => {
                      console.log("aqui");
                      console.log(res);
                      console.log("aqui");
                      this.loadingSave.dismiss();
                      this.goToPublication(idPublicacion);
                    },
                    (err) => {
                      this.util.presentToast(
                        'Una de las imagenes no pudo subirse correctamente'
                      );
                      this.loadingSave.dismiss();
                      this.goToPublication(idPublicacion);
                    }
                  );
                })
                .catch((err) => {
                  this.util.presentToast(
                    'Una de las imagenes no pudo subirse correctamente'
                  );
                  this.loadingSave.dismiss();
                  this.goToPublication(idPublicacion);
                });
            },
            (err) => {
              console.log(err);
              this.util.presentToast(
                'Una de las imagenes no pudo subirse correctamente'
              );
              this.loadingSave.dismiss();
              this.goToPublication(idPublicacion);
            }
          );
        }
      }
    } else {
      this.publicationService.delete(idPublicacion).subscribe(
        (res: any) => {
          this.util.presentToast(
            'Debe subir al menos una imagen'
          );
          this.loadingSave.dismiss();
        },
        (err: any) => {
          console.log(err);
        },
        () => { }
      );
      
      
    }
  }*/
    sendPhotos(idPublicacion: string) {
      console.log("Inicio de subida de imágenes");
    
      if (this.arrayPhotos.length === 0) {
        this.publicationService.delete(idPublicacion).subscribe(
          () => {
            this.util.presentToast(this.translate.instant('DEBE_SUBIR_AL_MENOS_UNA_IMAGEN'));
            this.loadingSave.dismiss();
          },
          (err) => {
            console.log('Error al eliminar la publicación:', err);
          }
        );
        return;
      }
    
      // Subir la portada, que es el primer elemento del array
      const filePortada = this.arrayPhotos[0];
      
      if (!filePortada) {
        console.log("Error: No hay archivo de portada");
        this.util.presentToast("Debe seleccionar al menos una imagen");
        return;
      }
      console.log(filePortada);
      this.imageService.generateUrl(filePortada).subscribe(
        (x) => {
          console.log("Generada URL de la portada:", x);
          const image = new Image();
          image.urlImage = x.value.urlImage;
    
          // Subir la portada como urlPrincipalImage
          const dataPortada = {
            Id: idPublicacion,
            urlPrincipalImage: image.urlImage,
            publisherId: this.iduser,
          };
          console.log("datos portada");
          console.log(dataPortada);
          console.log("datos portada");

          this.publicationService.addurlPrincipalImage(dataPortada).subscribe(
            (res: any) => {
              console.log('Imagen portada subida con éxito');
    
              // Subir la portada como una imagen regular
              this.imageService.createimage(image.urlImage).then((i) => {
                const idImage = i.value;
                const data = {
                  idImage: idImage,
                  idPublication: idPublicacion,
                  number: 0, // Índice 0 ya que es la primera imagen
                };
    
                this.publicationService.addImageToPublication(data).subscribe(
                  () => {
                    console.log('Imagen portada agregada como imagen regular');
                    this.subirImagenesRestantes(idPublicacion);
                  },
                  (err) => {
                    console.log('Error al agregar la portada como imagen regular:', err);
                    this.util.presentToast('Error al subir la imagen de portada');
                    this.eliminarPublicacion(idPublicacion);
                  }
                );
              }).catch((err) => {
                console.log('Error al crear imagen de portada:', err);
                this.util.presentToast('Error al subir la imagen de portada');
                this.eliminarPublicacion(idPublicacion);
              });
            },
            (err) => {
              console.log('Error al subir la portada:', err);
              this.util.presentToast('Error al establecer imagen principal');
              this.eliminarPublicacion(idPublicacion);
            }
          );
        },
        (err) => {
          console.log('Error al generar URL para la portada:', err);
          this.util.presentToast('No se pudo procesar la imagen de portada');
          this.eliminarPublicacion(idPublicacion);
        }
      );
    }
    
    // Subir imágenes restantes
    subirImagenesRestantes(idPublicacion: string) {
      console.log("Iniciando subida de imágenes adicionales");
    
      const promises = this.arrayPhotos.slice(1).map((file, index) => {
        return new Promise<void>((resolve, reject) => {
          this.imageService.generateUrl(file).subscribe(
            (x) => {
              const additionalImage = new Image();
              additionalImage.urlImage = x.value.urlImage;
    
              this.imageService.createimage(additionalImage.urlImage).then((i) => {
                const idImage = i.value;
                const data = {
                  idImage: idImage,
                  idPublication: idPublicacion,
                  number: index + 1,
                };
    
                this.publicationService.addImageToPublication(data).subscribe(
                  () => {
                    console.log(`Imagen ${index + 1} subida con éxito`);
                    resolve();
                  },
                  (err) => {
                    console.log(`Error al agregar la imagen ${index + 1}:`, err);
                    reject(err);
                  }
                );
              }).catch((err) => {
                console.log(`Error al crear imagen ${index + 1}:`, err);
                reject(err);
              });
            },
            (err) => {
              console.log(`Error al generar URL para la imagen ${index + 1}:`, err);
              reject(err);
            }
          );
        });
      });
    
      Promise.allSettled(promises).then((results) => {
        const errores = results.filter((result) => result.status === "rejected");
        if (errores.length > 0) {
          console.log("Errores al subir algunas imágenes:", errores);
          this.util.presentToast('Algunas imágenes no pudieron subirse');
        }
    
        console.log('Proceso de imágenes completado');
        this.loadingSave.dismiss();
        this.goToPublication(idPublicacion);
      });
    }
    
    // Función para eliminar publicación si algo falla
    eliminarPublicacion(idPublicacion: string) {
      this.publicationService.delete(idPublicacion).subscribe(() => {
        this.util.presentToast('Debe subir al menos una imagen');
        this.loadingSave.dismiss();
      });
    }
    
    
    
  removePhotos(idPublicacion: string) {
    const data = {
      id: idPublicacion,
    };
    this.publicationService.removeImages(data).subscribe((res) => {
      this.editPhotos(idPublicacion);
    });
  }

  editPhotos(idPublicacion: string) {
    console.log("📌 Subiendo nuevas fotos para la publicación:", idPublicacion);
  
    if (this.arrayPhotos.length === 0) {
      console.log("❌ No hay imágenes nuevas para subir.");
      return;
    }
  
    const promises = this.arrayPhotos.map((file, index) => {
      return new Promise<void>((resolve, reject) => {
        if (file instanceof File) {
          this.imageService.generateUrl(file).subscribe(
            (x) => {
              const image = new Image();
              image.urlImage = x.value.urlImage;
  
              if (index === 0) {
                const data = {
                  id: idPublicacion,
                  urlPrincipalImage: image.urlImage,
                  publisherId: this.iduser,
                };
                this.publicationService.addurlPrincipalImage(data).subscribe(
                  () => console.log("✅ Imagen portada actualizada"),
                  (err) => console.log("❌ Error actualizando imagen portada:", err)
                );
              }
  
              this.imageService.createimage(image.urlImage).then((i) => {
                const idImage = i.value;
                const data = {
                  idImage: idImage,
                  idPublication: idPublicacion,
                  number: index,
                };
  
                this.publicationService.addImageToPublication(data).subscribe(
                  () => {
                    console.log(`✅ Imagen ${index + 1} agregada correctamente`);
                    resolve();
                  },
                  (err) => {
                    console.error(`❌ Error al agregar la imagen ${index + 1}:`, err);
                    reject(err);
                  }
                );
              });
            },
            (err) => {
              console.error(`❌ Error al generar URL de la imagen ${index + 1}:`, err);
              reject(err);
            }
          );
        } else {
          resolve();
        }
      });
    });
  
    Promise.all(promises).then(() => {
      console.log("✅ Todas las imágenes subidas correctamente.");
      this.loadingSave.dismiss();
      this.goToPublication(idPublicacion);
    });
  }
  

  goToPublication(id: string) {
    this.event.publishInit({
      publication: 'add',
    });
    this.nav.navigateBack('/tabs/home');
  }

  async presentActionSheetPhoto(event, index) {
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: this.translate.instant('CAMARA'),
          icon: 'camera-outline',
          handler: () => {
            console.log('Delete clicked');
            this.takeCamera(event, index);
          },
        },
        {
          text: this.translate.instant('GALERIA'),
          icon: 'images-outline',
          handler: () => {
            document.getElementById('filesx').click();
          },
        },
        {
          text: this.translate.instant('CANCELAR'),
          icon: 'close',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          },
        },
      ],
    });
    await this.actionSheet.present();

    const { role } = await this.actionSheet.onDidDismiss();
    console.log('onDidDismiss resolved with role', role);
  }

  async presentAlertPerfil() {
    const alert = await this.alertController.create({
      cssClass: 'alert-adverG',
      mode: 'ios',
      message: this.translate.instant('HAZ_EXCEDIDO_MONTO_MAXIMO'),
      buttons: [
        {
          text: this.translate.instant('NO'),
          role: 'cancel',
          cssClass: 'secondary',
          handler: (blah) => {
            console.log('Confirm Cancel: blah');
            this.price = Number(
              this.price
                .toString()
                .substring(0, this.price.toString().length - 1)
            );
          },
        },
        {
          text: this.translate.instant('SI'),
          handler: () => {
            console.log('Confirm Okay');
            this.price = null;
            this.currency = 'aa688685-90ad-4e06-a91e-5c27babcd9dd';
          },
        },
      ],
    });

    await alert.present();

    const { role } = await alert.onDidDismiss();
  }
  async removeDeletedPhotos(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.publicationService.getImagesByPublication(this.idPub).subscribe(
        (existingImages: any[]) => {
          console.log("📌 Imágenes actuales en la publicación:", existingImages);
  
          // **Filtrar imágenes que ya no están en `this.photos[]`**
          const imagesToDelete = existingImages.filter(img => !this.photos.includes(img.UrlImage));
  
          if (imagesToDelete.length === 0) {
            console.log("ℹ️ No hay imágenes eliminadas para borrar.");
            return resolve();
          }
  
          console.log("🗑 Eliminando imágenes antiguas:", imagesToDelete);
          const deletePromises = imagesToDelete.map(img =>
            this.publicationService.deleteImage(img.Id, this.idPub).toPromise() // Pasar también `this.idPub`
          );
  
          Promise.all(deletePromises)
            .then(() => {
              console.log("✅ Imágenes eliminadas correctamente.");
              resolve();
            })
            .catch((err) => {
              console.error("❌ Error eliminando imágenes:", err);
              reject(err);
            });
        },
        (err) => {
          console.error("❌ Error obteniendo imágenes actuales:", err);
          reject(err);
        }
      );
    });
  }
  
  

}
