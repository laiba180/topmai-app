import { TranslateService } from '@ngx-translate/core';


import { Capacitor } from '@capacitor/core';
import {
  Component,
  ElementRef,
  NgZone,
  OnInit,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import {
  IonContent,
  MenuController,
  NavController,
  Platform,
} from '@ionic/angular';
import { Router } from '@angular/router';
import { Subscription, timer } from 'rxjs';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import OneSignal from 'onesignal-cordova-plugin';
import { GlobalEventService } from '../services/global-event.service';
import { ApiService } from '../services/api.service';
import { UtilService } from '../services/util.service';
import { SwiperContainer } from 'swiper/element';
import { CategoryData } from '../models/category.model';
import { AuthenticationService } from '../services/authentication.service';
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { debounceTime } from 'rxjs/operators';
import { Subject } from 'rxjs';

declare let google;

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit, OnDestroy {
  @ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;
  @ViewChild(IonContent) content: IonContent;
  @ViewChild('slides', { static: false }) swiperContainer:
    | ElementRef<SwiperContainer>
    | undefined;
  items: Array<any>;
  topSliderItems: Array<any>;
  selectedCategory;
  uid: any;
  categoriesRow1: Array<any>;
  categoriesRow2: Array<any>;
  categoriesRow3: Array<any>;
  categoriesRow4: Array<any>;
  second = 1000;
  minute = this.second * 60;
  hour = this.minute * 60;
  day1 = this.hour * 24;
  end: any;
  now: any;
  day: any;
  hours: any;
  minutes: any;
  seconds: any;
  source = timer(0, 1000);
  respuestagetSubcategoriesMostUsed: any = [];
  respuestagetSubcategoriesMostUsed1: any = [];
  myInput: any = '';
  selectFilter: any = '1';
  numberFilter: any = 0;
  itemsVirticale: Array<any> = [];
  publications: Array<any> = [];
  showSpinner = false;

  isListItemOpened = false;
  isListItemOpened1 = false;
  isListItemOpened2 = false;
  freeOrder = false;
  minPriceFilter: any;
  maxPriceFilter: any;
  showSell = false;
  showEmpty = false;
  bandV: any = 2;
  public conditionFilter = [
    { val: 'Nuevo', isChecked: false },
    { val: 'Restaurado', isChecked: false },
    { val: 'Usado', isChecked: false },
    { val: 'Para pieza o no funciona', isChecked: false },
    { val: 'Sin especificar', isChecked: false },
  ];
  cargando = false;
  loadingSubCategories = true;
  arrayCharge: any = [];
  page = 2;
  showScrollCat = true;
  itemSize = 100;
  location = null;
  subscriptions = new Subscription();
  publicacionesByCategoria = [];
  private searchSubject: Subject<string> = new Subject<string>();
  currentIndex: number = 0;
  slideCount: number = 3; // Número total de slides
  autoplayInterval: any;

  searchPlaceholder: string = '';
  popoverProteccionAbierto = false;
  eventoPopoverProteccion: any;
  constructor(
    private router: Router,
    private nav: NavController,
    private api: ApiService,
    private util: UtilService,
    private menu: MenuController,
    public event: GlobalEventService,
    public platform: Platform,
    private zone: NgZone,
    private readonly authenticationService: AuthenticationService,

    private translate: TranslateService
  ) {
    this.selectedCategory = -1;

      // Escuchar cambios de idioma
    this.translate.onLangChange.subscribe(() => {
      this.translateCategories();
      this.translateSubcategories();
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
  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.slideCount;
    const slidesElement = document.querySelector('.slides') as HTMLElement;
    slidesElement.style.transform = `translateX(-${this.currentIndex * 100}%)`;
  }
  startAutoplay() {
    this.autoplayInterval = setInterval(() => {
      this.nextSlide();
    }, 3000); // Cambia de slide cada 3 segundos
  }

  // Detener autoplay
  stopAutoplay() {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
    }
  }
  async ngOnInit() {
    this.startAutoplay();

    this.searchSubject.pipe(debounceTime(300)).subscribe(() => {
      this.setInput();
    });
  
   
    this.location = localStorage.getItem('selllocation');
    if (this.location === 'yes') {
      this.showSell = true;
    } else if (this.location === 'no') {
      this.showSell = false;
    } else {
      //this.getLocation();
    }

    this.menu.swipeGesture(false);

    for (let i = 0; i < 10; ++i) {
      this.arrayCharge.push(i);
    }

     this.initNotification();
    this.getSubcategoriesMostUsed();
    this.getAllCategories();
    this.getPublicationsVir();

    this.subscriptions.add(
      this.event.getObservableInit().subscribe(() => {
        this.page = 0;
        this.getPublicationsVir();
      })
    );

    this.subscriptions.add(
      this.event.getObservableHome().subscribe(() => {
        this.selectedCategory = -1;
      })
    );
  }
  onInputChange(event: any) {
    this.searchSubject.next(event.target.value); // Emitir el valor del input al Subject
  }
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.stopAutoplay();

  }

  getLocation() {
    if (this.location === null) {
      let lat;
      let lng;

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            lat = position.coords.latitude;
            lng = position.coords.longitude;
            const latlng = new google.maps.LatLng(lat, lng);
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode(
              { latLng: latlng },
              (results, status) => {
                if (status !== google.maps.GeocoderStatus.OK) {
                  
                }
                if (status === google.maps.GeocoderStatus.OK) {
                  const addr = results[0].formatted_address;
                  if (
                    addr.includes('EE. UU.') ||
                    addr.includes('EEUU') ||
                    addr.includes('México') ||
                    addr.includes('Mexico')
                  ) {
                    this.showSell = true;
                    localStorage.setItem('selllocation', 'yes');
                  } else {
                    this.showSell = false;
                    localStorage.setItem('selllocation', 'no');
                  }
                }
              },
              (err) => {
                
              }
            );
          },
          (error) => {
            
          }
        );
      }
    }
  }

  ionViewDidEnter() {
    this.getPublicationsVir();
  }

  doRefresh(event) {
    this.getSubcategoriesMostUsed();
    this.getAllCategories();
    this.slideChanged();
    this.getPublicationsVir();
    event.target.complete();
  }

  async getAllCategories() {
    const data = {
      pageIndex: 1,
      pageSize: 26
    };
    const categories = localStorage.getItem('categories');
    if (categories !== null) {
      this.topSliderItems = JSON.parse(categories);
      

      
      

    }

    

    await this.api.getAllCategories(data)
      .then((categoriesResult: CategoryData) => {
        const newCategories = categoriesResult?.data?.map((item: any) => ({
          id: item.Id,
          //name: item.Name,
          name: `${item.Name}`,
          translatedName: '',
          description: item.Description,
          urlImage: item.UrlImage,
          iconName: item.IconName,
          index: item.Index,
          deleted: item.Deleted,
          atributes: item.Atributes,
          //subcategories: item.Subcategories,
          subcategories: item.Subcategories.map((subItem: any) => ({
            ...subItem,
            Name: `${subItem.Name}`, // Clave de traducción
            translatedName: '', // Aquí almacenaremos el valor traducido
          })),
          page: 1,
          publications: [],
        })) || [];

        localStorage.setItem('categories', JSON.stringify(newCategories));
        this.topSliderItems = newCategories;
        this.topSliderItems.forEach(category => {
          category.subcategories.sort((a, b) => {
              if (a.Name === "Otros") return 1; // "Otros" siempre al final
              if (b.Name === "Otros") return -1;
              return a.Index - b.Index; // Orden normal por Index
          });
        });
        this.translateCategories();

      }).catch((err) => { 
        /* if (err.statusText === 'Unknown Error' || err.status === 404) {
           if (this.topSliderItems === undefined) {
             this.topSliderItems = JSON.parse(
               localStorage.getItem('categories')
             );
           }
 
           this.util.presentToast(
             'Error de conexión , intentando conectar nuevamente ..'
           );
           setTimeout(() => {
             this.initNotification();
             this.getSubcategoriesMostUsed();
             this.getAllCategories();
             this.slideChanged();
             this.getPublicationsVir();
           }, 5000);
         } else {
           if (err.error === 'Las credenciales no son válidas') {
             const msj =
               'Los credenciales de login no son válidas , cierre sesión e inicie nuevamente para utilizar las ' +
               'funciones de topmai';
             this.util.presentToast(msj);
           }
         }*/
      }
      );
  }

  //Método para traducir las categorías y sub
  translateCategories() {
    this.topSliderItems.forEach((category) => {
      // Traducir el nombre de la categoría
      this.translate.get(category.name).subscribe((translatedName: string) => {
        category.translatedName = translatedName;
      });
  
      // Traducir los nombres de las subcategorías
      category.subcategories.forEach((subcategory: any) => {
        this.translate.get(subcategory.Name).subscribe((translatedName: string) => {
          subcategory.translatedName = translatedName;
        });
      });
    });
  
    // Forzar la actualización de la vista
    this.topSliderItems = [...this.topSliderItems];
  }

  

  initNotification() {
    if (Capacitor.getPlatform() === 'web') {
      return;
    }
    
    OneSignal.User.getOnesignalId().then(userId => {
      if(userId){
        

        const data = {
          id: this.authenticationService.userId,
          connectionId: userId,
        };
        this.api.connectToChat(data).subscribe(
          () => {
            
            
          },
          (err) => {
            
          }
        );
      }
    }).catch(error => {
      
    });
    
    /*
    OneSignal.setAppId('0e23300a-4249-404e-b118-524a5ab9fb77');
    OneSignal.getDeviceState((stateChanges) => {
      if (stateChanges?.hasNotificationPermission) {
        const data = {
          id: this.authenticationService.userId,
          connectionId: stateChanges.userId,
        };
        this.api.connectToChat(data).subscribe(
          () => {
            
          },
          (err) => {
            
          }
        );
      } else {
        
      }
      
    });
    */
    
  
  }

  async getSubcategoriesMostUsed() {
    const data = {};
    this.loadingSubCategories = true;
    this.respuestagetSubcategoriesMostUsed = [];
    this.respuestagetSubcategoriesMostUsed1 = [];
  
  
    const subcategory = JSON.parse(localStorage.getItem('subcategories'));
    
  
    if (subcategory !== null && subcategory !== undefined) {
      
  
      // Transformar los datos para incluir claves de traducción
      const subcategories = subcategory.subcategories.map((item: any) => ({
        ...item,
        Name: item.Id === "873489DA-D8F0-447C-9CE0-1FD4CFD6B723" && item.Name.toLowerCase() === "otros" ? "Autos" : item.Name,
        translatedName: '', 
      }));
  
      if (this.platform.width() > 500) {
        this.respuestagetSubcategoriesMostUsed = subcategories || [];
        this.showScrollCat = false;
      } else {
        for (let i = 0; i < subcategories.length; ++i) {
          if (i < 10) {
            this.respuestagetSubcategoriesMostUsed.push(subcategories[i]);
          } else {
            this.respuestagetSubcategoriesMostUsed1.push(subcategories[i]);
          }
        }
      }
  
      // Traducir los nombres
      this.translateSubcategories();
  
      this.loadingSubCategories = false;
      return;
    }
  
    
  
    // Llamar a la API para obtener las subcategorías
    await this.api.getSubcategoriesMostUsed(data).subscribe(
      (res: any) => {
  
        this.loadingSubCategories = false;
        this.respuestagetSubcategoriesMostUsed = [];
        this.respuestagetSubcategoriesMostUsed1 = [];
  
        // Transformar los datos para incluir claves de traducción
        const subcategories = res.subcategories.map((item: any) => ({
          ...item,
          Name: item.Id === "873489DA-D8F0-447C-9CE0-1FD4CFD6B723" && item.Name.toLowerCase() === "otros" ? "Autos" : item.Name,
          translatedName: '', 
        }));
  
  
        // Guardar en localStorage
        localStorage.setItem('subcategories', JSON.stringify({ subcategories }));
        
  
        if (this.platform.width() > 500) {
          this.respuestagetSubcategoriesMostUsed = subcategories || [];
          this.showScrollCat = false;
        } else {
          for (let i = 0; i < subcategories.length; ++i) {
            if (i < 10) {
              this.respuestagetSubcategoriesMostUsed.push(subcategories[i]);
            } else {
              this.respuestagetSubcategoriesMostUsed1.push(subcategories[i]);
            }
          }
        }
  
  
        // Traducir los nombres
        this.translateSubcategories();
  
        this.loadingSubCategories = false;
      },
      (err) => {
        
        if (err.statusText === 'Unknown Error' || err.status === 404) {
          this.util.presentToast('Error de conexión , intentando conectar nuevamente .. ');
        }
      }
    );
  }


  translateSubcategories() {
    // Traducir los nombres de las subcategorías en respuestagetSubcategoriesMostUsed
    this.respuestagetSubcategoriesMostUsed.forEach((item: any) => {
      this.translate.get(item.Name).subscribe((translatedName: string) => {
        item.translatedName = translatedName;
      });
    });
  
    // Traducir los nombres de las subcategorías en respuestagetSubcategoriesMostUsed1
    this.respuestagetSubcategoriesMostUsed1.forEach((item: any) => {
      this.translate.get(item.Name).subscribe((translatedName: string) => {
        item.translatedName = translatedName;
      });
    });
  
    // Forzar la actualización de la vista
    this.respuestagetSubcategoriesMostUsed = [...this.respuestagetSubcategoriesMostUsed];
    this.respuestagetSubcategoriesMostUsed1 = [...this.respuestagetSubcategoriesMostUsed1];
  }


  // no sé para qué es este método
  async getPublicationsVir() {
    this.zone.run(async () => {
      this.cargando = false;
      await this.api.getAllPublications(0).subscribe(
        (res: any) => {
          

          
          
          
          

          if (
            this.publications.length === 0 ||
            (this.publications.length > 0 &&

              this.publications[0].Name !== res[0].Name)
          ) {
            this.cargando = true;
            this.publications = res;
            console.log("aacaaaaaaa");
            console.log(this.publications)
            this.publications.forEach((item) => {
              item.viewImage = true;
            });
          } 

          this.itemSize = 100;
          this.swiperContainer.nativeElement.swiper.update();
          this.virtualScroll.checkViewportSize();
        },
        (error) => {
          if (error.statusText === 'Unknown Error') {
            this.util.presentToast(
              'Error de conexión , intentando conectar nuevamente .. '
            );
            /* setTimeout(() => {
               this.getPublicationsVir();
             }, 5000);*/
          } else {
            if (error.status === 401) {
              const msj =
                'Las credenciales no son válidas, por favor cierre sesión e inicie nuevamente para ' +
                'utilizar las funciones de Topmai';
              this.util.presentToast(msj);
            }
          }
        }
      );
    });
  }
  async loadData(event) {
    const data = {
      id: this.api.clickedcategory,
      page: this.topSliderItems[this.selectedCategory].page+1,
    };
  
    
    await this.api.getPublicationsByCategory(data).subscribe(
      (res: any) => {
  
        // Concatenar los nuevos datos al arreglo existente
        this.topSliderItems[this.selectedCategory].publications =
          this.topSliderItems[this.selectedCategory].publications.concat(res.result);
  
        this.topSliderItems[this.selectedCategory].page =
          this.topSliderItems[this.selectedCategory].page + 1;
  
        // No es necesario vaciar publicacionesByCategoria
        this.publicacionesByCategoria = this.publicacionesByCategoria.concat(res.result);
  
        event.target.complete();
  
        setTimeout(() => {
          this.swiperContainer.nativeElement.swiper.update();
          this.virtualScroll.checkViewportSize();
        }, 500);
      },
      (err) => {
        if (err.statusText === 'Unknown Error') {
          this.util.presentToast(
            'Error de conexión, intentando conectar nuevamente...'
          );
        }
      }
    );
  }
  
  async loadDataVir(event) {
    
    this.zone.run(async () => {
      this.cargando = false;
      await this.api.getAllPublications(this.bandV).subscribe(
        (res: any) => {
          this.cargando = true;
          this.publications = this.publications.concat(res);

          event.target.complete();
          this.bandV = this.bandV + 1;

          this.itemSize = this.publications.length;

          this.virtualScroll.checkViewportSize();
          this.swiperContainer.nativeElement.swiper.update();
        },
        (err) => {
          if (err.statusText === 'Unknown Error') {
            this.util.presentToast(
              'Error de conexión , intentando conectar nuevamente .. '
            );
            /*setTimeout(() => {
              this.loadDataVir(event);
            }, 5000);*/
          }
        }
      );
    });
  }

  consultarsinglecategory(item) {
    void this.router.navigate(['/tabs/singlesubcategory', item]);
  }

  async slideChanged() {
    
    const index = this.swiperContainer.nativeElement.swiper.activeIndex;
    document.getElementById('scroll-letter-' + (index)).scrollIntoView();
    this.selectedCategory = index - 1;
    this.virtualScroll.scrollToIndex(0);
    setTimeout(() => {
      const items = document.getElementById('viewMain');
      items.scrollIntoView();
      this.swiperContainer.nativeElement.swiper.update();
    }, 500);

    if (index - 1 > -1) {
      
      this.api.clickedcategory = this.topSliderItems[index - 1].id;
      const data = {
        id: this.api.clickedcategory,
        page: this.topSliderItems[this.selectedCategory].page,
      };
      this.publicacionesByCategoria = [];
      await this.api.getPublicationsByCategory(data).subscribe((rta: any) => {
        this.publicacionesByCategoria = rta.result;
      });
    }
  }

  segmentChanged() {

    this.swiperContainer.nativeElement.swiper.slideTo(
      Number(this.selectedCategory) + 1
    );
  }

  updateSlide() {
    setTimeout(() => {
      this.swiperContainer.nativeElement.swiper.update();
    }, 500);
  }

  showDate() {
    const distance = this.end - this.now;
    this.day = Math.floor(distance / this.day1);
    this.hours = Math.floor((distance % this.day1) / this.hour);
    this.minutes = Math.floor((distance % this.hour) / this.minute);
    this.seconds = Math.floor((distance % this.minute) / this.second);
  }

  async goToCreatePublication(ev: Event) {
    if (localStorage.getItem('UserProfile') == null) {
      await this.util.presentToast(
        'Debe completar su perfil para poder realizar esta acción'
      );
      this.router.navigate(['authentication/edit-profile']);
      return;
    }
  
    // Mostrar el popover antes de navegar
    this.eventoPopoverProteccion = ev;
    this.popoverProteccionAbierto = true;
  
    // Cerrar el popover y luego navegar
    setTimeout(() => {
      this.popoverProteccionAbierto = false; // Cierra el popover
      setTimeout(() => {
        this.nav.navigateForward(['/add-publication']);
      }, 300); // Pequeño retraso para evitar cortes bruscos
    }, 2000); // Se muestra por 2 segundos
  }
  
  cerrarPopoverProteccion() {
    this.popoverProteccionAbierto = false;
  }
  // actualizarinicioencategorias() {
  //     this.selectedCategory = -1;
  //     this.util.loading2segundos('Actualizando...');
  // }

  gotoItem(id) {
    console.log('voy a la publicacion');
    void this.router.navigate([`/publication-detail/${id}`], { queryParams: { fromProfile: false } });
  }

  getClass(i) {
    if (i === 0) {
      return 'left-col first-row';
    } else if (i === 1) {
      return 'right-col first-row';
    } else if (i % 2 === 0) {
      return 'left-col';
    } else {
      return 'right-col';
    }
  }

  setInput() {
    if (this.myInput.trim() !== '') {
      this.showEmpty = false;
      this.getPublications(0);
    } else {
      this.getPublicationsVir();
    }
  }

  async getPublications(id) {
    const data = {
      query: this.myInput,
      filter: id,
    };
    this.showSpinner = true;
    this.itemsVirticale = [];
    this.publications = [];
    await this.api.searchPublication(data).subscribe(
      (res: any) => {
        

        
        

        this.itemsVirticale = res;
        this.publications = res;
        this.itemsVirticale.forEach((item) => {
          item.modify = false;
        });
        this.showSpinner = false;
        this.numberFilter = this.itemsVirticale.length;
        this.showEmpty = this.numberFilter === 0;
      },
      (error) => {
        this.showSpinner = false;
        if (error?.error?.error) {
          this.util.closeLoading();
          this.util.presentToast(error?.error?.error);
        }
      }
    );
  }
  normalize(value: string): string {
    return value
      ? value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      : '';
  }
  //MENU

  openMenu() {
    this.menu.open('end');
  }

  toggleAccordion() {
    this.isListItemOpened = !this.isListItemOpened;
  }

  toggleAccordion1() {
    this.isListItemOpened1 = !this.isListItemOpened1;
  }

  toggleAccordion2() {
    this.isListItemOpened2 = !this.isListItemOpened2;
  }

  setFilter(ev) {
    this.selectedFilter(ev);
  }

  //ordenar
  selectedFilter(ev) {
    switch (this.selectFilter) {
      case '1':
        this.getPublications1(0, ev);
        break;
      case '2':
        this.getPublications1(1, ev);
        break;
      case '3':
        this.getPublications1(2, ev);
        break;

      default:
        this.getPublications1(0, ev);
        break;
    }
  }

  getPublications1(id, ev) {
    const data = {
      query: this.myInput,
      filter: id,
    };
    this.showSpinner = true;
    this.itemsVirticale = [];
    this.publications = [];
    this.api.searchPublication(data).subscribe(
      (res: any) => {
        this.publications = res;
        this.publications.forEach((item) => {
          item.modify = false;
        });
        this.conditionFilterS();
      },
      (error) => {
        this.showSpinner = false;
        if (error?.error?.error) {
          this.util.closeLoading();
          this.util.presentToast(error?.error?.error);
        }
      }
    );
  }

  conditionFilterS() {
    let band = 0;
    for (const element of this.conditionFilter) {
      if (element.isChecked) {
        for (const item of this.publications) {
          if (item.condition) {
            if (item.condition === element.val) {
              this.itemsVirticale.push(item);
            }
          }
        }
      } else {
        band = band + 1;
      }
    }
    if (band === this.conditionFilter.length) {
      this.itemsVirticale = this.publications;
    }
    this.priceFilter();
  }

  priceFilter() {
    if (this.minPriceFilter) {
      this.itemsVirticale = this.itemsVirticale.filter(
        (item) => item.price >= this.minPriceFilter
      );
    }
    if (this.maxPriceFilter) {
      this.itemsVirticale = this.itemsVirticale.filter(
        (item) => item.price <= this.maxPriceFilter
      );
    }
    this.freeFilter();
  }

  //enviogratis
  freeFilter() {
    if (this.freeOrder) {
      for (const element of this.itemsVirticale) {
        element.modify = !element.hasFreeShippment;
      }
      this.showSpinner = false;
      this.numberFilter = this.itemsVirticale.length;
      this.showEmpty = this.numberFilter === 0;
      this.menu.close();
    } else {
      for (const item of this.itemsVirticale) {
        item.modify = false;
      }
      this.showSpinner = false;
      this.numberFilter = this.itemsVirticale.length;
      this.showEmpty = this.numberFilter === 0;
      this.menu.close();
    }
  }

  resetFilter() {
    this.itemsVirticale = [];
    this.conditionFilter.forEach((item) => {
      item.isChecked = false;
    });
    this.minPriceFilter = null;
    this.maxPriceFilter = null;
    this.freeOrder = false;
    this.selectFilter = '1';
    this.isListItemOpened = false;
    this.isListItemOpened1 = false;
    this.isListItemOpened2 = false;
    this.menu.close();
    this.getPublications(0);
  }

  async openSellerProfileModel(id) {
    if (this.router.url.includes('/publication-detail/')) {
      this.event.publishSomeData({
        data: id,
      });
    } else {
      void this.router.navigate([`/publication-detail/${id}`]);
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

  loadImage(item) {
    item.viewImage = false;
  }

  errorLoad(item) {
    item.urlPrincipalImage = 'assets/nodisponible.png';
  }

  clearInput() {
    if (this.myInput === '') {
      
      this.resetComponentState();  // Llama al método de reinicio
    }
  }
  
  
  resetComponentState() {
    // Reinicia las variables del estado del componente
    this.myInput = '';  // Resetea el campo de búsqueda
    this.publications = [];  // Limpia las publicaciones actuales
    this.itemsVirticale = [];  // Limpia otros elementos si es necesario
    this.showEmpty = false;
    this.showSpinner = false;
    this.page = 0;  // Reinicia la paginación
    this.selectedCategory = -1;  // Resetea la categoría seleccionada
  
    // Llama nuevamente a los métodos que cargan datos iniciales
    this.getPublicationsVir();  // Vuelve a cargar las publicaciones del home
    this.getSubcategoriesMostUsed();  // Si es necesario, recarga las subcategorías
    this.getAllCategories();  // Si es necesario, recarga las categorías
  
    // Si tienes scroll virtual o swiper, actualízalos
    if (this.swiperContainer && this.swiperContainer.nativeElement) {
      this.swiperContainer.nativeElement.swiper.update();  // Actualiza el swiper
    }
    this.virtualScroll.checkViewportSize();  // Actualiza el scroll virtual
  }
  
getFormattedLocation(item: any, usePublisher: boolean = true): string {
  if (!item) return '';

  const source = usePublisher ? item.Publisher : item;
  if (!source) return '';

  const parts = [
    source.City,
    source.State,
    source.Land
  ];

  return parts.filter(part => !!part).join(', ');
}


}
