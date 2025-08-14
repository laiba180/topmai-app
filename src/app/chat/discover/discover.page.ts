import { Component, HostListener, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ImageService } from 'src/app/services/profile/image.service';
import { Image } from './../../models/image.model';
import { UtilService } from 'src/app/services/util.service';
import { ApiService } from 'src/app/services/api.service';
import {
  LoadingController,
  Platform,
  ModalController,
  PopoverController,
  ToastController,
  NavController,
  ActionSheetController,
  AlertController,
} from '@ionic/angular';
import { Router,NavigationEnd } from '@angular/router';
import { RedSocialService } from 'src/app/services/red-social.service';
import { ModalSwipePage } from 'src/app/modal-swipe/modal-swipe.page';
import { PopoverLikesPage } from 'src/app/popover-likes/popover-likes.page';
import { PopoverComentsPage } from 'src/app/popover-coments/popover-coments.page';
import { GlobalEventService } from '../../services/global-event.service';
import { AlbumModelPage } from '../album-model/album-model.page';
import { PrivacidadPage } from '../privacidad/privacidad.page';
import { PopoverPostPage } from 'src/app/popover-post/popover-post.page';
import { ModalEulaPage } from 'src/app/modal-eula/modal-eula.page';
import { ProfileService } from '../../services/profile/profile.service';
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-discover',
  templateUrl: './discover.page.html',
  styleUrls: ['./discover.page.scss'],
})
export class DiscoverPage implements OnInit {
  iduser = localStorage.getItem('uid');
  fullName = '';
  imageProfile: any = null;
  imagePortada: any = null;
  perfil: any;
  flagImg = false;
  flagImg2 = false;
  idImage = '';
  loadingImg = false;
  loadingImg2 = false;
  loading = true;
  contactPosts: any = [];
  empty = false;
  showLogin = false;
  term: any;
  respondingToCommentId: string | null = null;
  replyText: string = '';
  newComent = '';

  showHeader;
  items;
  constructor(
    private location: Location,
    private imageService: ImageService,
    private util: UtilService,
    public api: ApiService,
    public toastController: ToastController,
    private router: Router,
    private redSocialService: RedSocialService,
    public modalController: ModalController,
    public popoverController: PopoverController,
    public loadingController: LoadingController,
    private navController: NavController,
    public event: GlobalEventService,
    private platform: Platform,
    private action: ActionSheetController,
    private alertController: AlertController,
    private readonly profileService: ProfileService

  ) {
    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe((event: NavigationEnd) => {
      // Si vuelve desde la página de publicación, recarga
      if (event.urlAfterRedirects === '/discover' || event.url === '/discover') {
        this.getContactsPost();
      }
    });
    this.showHeader = false;
  }

  goToNewPost() {
    // this.imageProfile = null;
    // this.imagePortada = null;
    this.flagImg = false;
    this.flagImg2 = false;
    this.idImage = '';
    this.loadingImg = false;
    this.loadingImg2 = false;
    // this.loading = true;
    this.router.navigate(['/add-post']);
    /*
    const term = localStorage.getItem('EULATERMS');
    if (term !== 'YES') {
      this.openEULA();
    } else {
      this.router.navigate(['/add-post']);
    }
      */
  }

  goToProfile(id) {
    // this.imageProfile = null;
    // this.imagePortada = null;
    this.flagImg = false;
    this.flagImg2 = false;
    this.idImage = '';
    this.loadingImg = false;
    this.loadingImg2 = false;
    // this.loading = true;

    this.api.getProfile(id).subscribe((res: any) => {
      const item = { $implicit: res.result };
      item.$implicit.image = res.result.UrlImage;
      this.router.navigate(['chat/profile', { data: JSON.stringify(item) }]);
    });
  }

  async presentToastImg(type: string) {
    const toast = await this.toastController.create({
      message: 'Imagen de ' + type + ' actualizada con éxito',
      duration: 2000,
    });
    toast.present();
  }

  ngOnInit() {
    console.log(this.iduser);

    const uid = localStorage.getItem('uid');
    if (uid != null && uid != 'undefined' && uid != 'false') {
      this.getProfile();
      this.getContactsPost();
    } else {
      this.loading = false;
      this.showLogin = true;
    }

    this.platform.ready().then(async () => {
      if (this.platform.is('ios')) {
        const insets = await SafeArea.getSafeAreaInsets();
        document.getElementById('insetTopDiscover').style.paddingTop = insets.top.toString() + 'px';
  
      }
    
    
    });

    /*const term = localStorage.getItem('EULATERMS');
    if (term != 'YES') {
      this.openEULA();
    }
      */
  }

  ionViewWillEnter() {
    /*
    const uid = localStorage.getItem('uid');
    if (uid != null && uid != 'undefined' && uid != 'false') {
      this.getProfile();
      this.getContactsPost();
    } else {
      this.loading = false;
      this.showLogin = true;
    }*/
  }

  ionViewDidEnter() {
    this.platform.ready().then(async () => {
      // const insets = await SafeArea.getSafeAreaInsets();
      // document.getElementById('insetTopDiscover').style.paddingTop = insets.top.toString() + 'px';
    });
  }

  ngOnDestoy() {
    this.imageProfile = null;
    this.imagePortada = null;
    this.flagImg = false;
    this.flagImg2 = false;
    this.idImage = '';
    this.loadingImg = false;
    this.loadingImg2 = false;
    this.loading = true;
  }

  async getContactsPost() {
    const uid = localStorage.getItem('uid');
    const startTime = performance.now(); // Marca de inicio

    this.redSocialService.getContactsPostByProfileId(uid).subscribe(
      (res: any) => {
        if (!res.result || res.result.length === 0) {
          this.empty = true;
          return;
        }

        this.empty = false;
        this.contactPosts = res.result.map(contact => ({
          ...contact,
          comentFlag: false,
          traducido: false, // 🔁 toggle
          originalContent: contact.Content, // 📝 guarda original
          contenidoTraducido: null,        // 🔄 se llenará al traducir
        }));
        

        const imageRequests = this.contactPosts.map(contact => {
          const data2 = { id: contact.Publisher.ImageId };
          return this.api.getimage(data2).pipe(
            map((res2: any) => ({
              contact,
              imageUrl: res2.UrlImage || 'assets/avatarassetsimage.png'
            })),
            catchError(() => of({ contact, imageUrl: 'assets/avatarassetsimage.png' }))
          );
        });

        forkJoin(imageRequests).subscribe((results: any[]) => { 
          results.forEach(({ contact, imageUrl }) => {
            contact.Publisher.imageIdUrl = imageUrl;
            if (contact.Likes) {
              // Filtrar solo los likes activos
              const activeLikes = contact.Likes.filter(like => !like.Deleted);
              
              // Asignar solo los activos
              contact.Likes = activeLikes;
            
              // Verificar si el usuario actual dio like
              contact.Likes.FromId = activeLikes.some(like => like.FromId === this.iduser);
            }
            
          });
        
          this.showLogin = false;
          console.log(`Tiempo de ejecución de getContactsPost: ${(performance.now() - startTime).toFixed(2)} ms`);
          console.log(this.contactPosts)
        });
        
      },
      (error: any) => {
        console.error(error);
        if (error.statusText === 'Unknown Error') {
          this.util.presentToast('Error de conexión, reintentando...');
          setTimeout(() => this.getContactsPost(), 10000);
        } else if (error.status === 401) {
          this.util.presentToast('Credenciales inválidas. Cierra sesión e intenta de nuevo.');
        }
      }
    );
}


  takePicture(event: any, type: number) {
    const input = <File>event.target.files[0];
    const reader = new FileReader();

    reader.onload = (event: any) => {
      if (type == 1) {
        this.imageProfile = event.target.result;
        this.flagImg = true;
        this.sendPhotos(input, type);
      } else if (type == 2) {
        this.imagePortada = event.target.result;
        this.flagImg2 = true;
        this.sendPhotos(input, type);
      }
    };

    reader.readAsDataURL(event.target.files[0]);
  }

  sendPhotos(file, type) {
    if (type == 1) {
      this.loadingImg = true;
    } else if (type == 2) {
      this.loadingImg2 = true;
    }

    this.imageService.generateUrl(file).subscribe(
      (x) => {
        const image = new Image();
        image.urlImage = x.value.urlImage;

        this.imageService.createimage(image.urlImage).then((i) => {
          this.idImage = i.value;
          console.log(this.idImage);
          if (type === 1) {
            this.loadingImg = false;
            this.updateImageProfile(this.idImage);
          } else if (type === 2) {
            this.loadingImg2 = false;
            this.updateImagePortada(this.idImage);
          }
        }).catch((error) => {
          this.util.presentToast(error.error.value);
        });
      },
      (error) => {
        this.util.presentToast(error.error.value);
      }
    );
  }

  async updateImageProfile(idimage) {
    console.log(idimage);
    this.loadingImg = true;
    const data = { Id: this.iduser, ImageId: idimage };
    console.log(data);
    await this.api.updateProfile(data).subscribe((res: any) => {
      this.profileService.triggerRefreshProfile();
      console.log(res);
      this.flagImg = false;
      this.loadingImg = false;
      this.presentToastImg('perfil');
    });
  }

  async updateImagePortada(idimage) {
    this.loadingImg2 = true;
    const data = { id: this.iduser, urlPrincipalImage: idimage };
    console.log(data);
    await this.api.updateProfile(data).subscribe((res: any) => {
      this.flagImg2 = false;
      this.loadingImg2 = false;
      this.presentToastImg('portada');
    });
  }

  async getProfile() {
    this.api.getProfile(this.iduser).subscribe(
      async (res: any) => {
        console.log(res);
        this.perfil = res.result;
        this.fullName = this.perfil.FullName;
        this.imageProfile = this.perfil.UrlImage;
        this.imagePortada=this.perfil.UrlPrincipalImage;
        this.loading = false;
        this.showLogin = false;
      },
      (err: any) => {
        this.loading = false;
        this.util.presentToast(err.error.error);
      }
    );
  }

  comentActive(item: any) {
    if (item.comentFlag == false) {
      item.comentFlag = true;
      this.respondingToCommentId = null;
    } else {
      item.comentFlag = false;
    }
    console.log(item.comentFlag);
  }

  deleteActive(item: any) {
    if (!item.delete) {
      item.delete = true;
    } else {
      item.delete = false;
    }
  }

  login() {
    this.router.navigate(['/authentication']);
  }

  async openSwipe(images: any, indexImg: number) {
    const modal = await this.modalController.create({
      component: ModalSwipePage,
      componentProps: {
        images,
        indexImg,
      },
      cssClass: 'transparent-modal',
    });
    modal.present();
  }

  async deletePost(item: any) {
    const loading = await this.loadingController.create({
      mode: 'ios',
    });
    await loading.present();
    const data = { Id: item.Id, Deleted: true };
    console.log(data);
    await this.redSocialService.editPostById(data).subscribe(
      async (res: any) => {
        console.log(res);
        this.deleteActive(item);
        loading.dismiss();
        const toast = await this.toastController.create({
          message: 'Post Eliminado',
          duration: 2000,
        });
        toast.present();
        this.getContactsPost();
      },
      (err) => {
        console.log(err);
        loading.dismiss();
        if (err.error === undefined || err.error === null) {
          this.util.presentToast('Error de conexión');
        } else {
          if (err.status === 401) {
            this.util.presentToast(
              'Las credenciales no son válidas, por favor cierre sesión e inicie nuevamente para utilizar las funciones de Topmai'
            );
          }
        }
      }
    );
  }

  async likePost(idPost: string) {
    const loading = await this.loadingController.create({
      mode: 'ios',
    });
    await loading.present();
    const data = { fromId: this.iduser, postId: idPost };
    this.redSocialService.likePost(data).subscribe(
      (res: any) => {
        console.log(res);
        loading.dismiss();
        this.getContactsPost();
      },
      (err) => {
        loading.dismiss();
        if (err.error === undefined || err.error === null) {
          this.util.presentToast('Error de conexión');
        } else {
          if (err.status === 401) {
            this.util.presentToast(
              'Las credenciales no son válidas, por favor cierre sesión e inicie nuevamente para utilizar las funciones de Topmai'
            );
          }
        }
      }
    );
  }

  async comentPost(idPost: string) {
    const loading = await this.loadingController.create({
      mode: 'ios',
    });
    await loading.present();
    const data = {
      fromId: this.iduser,
      postId: idPost,
      comment: this.newComent,
    };
    this.redSocialService.comentPost(data).subscribe(
      (res: any) => {
        console.log(res);
        loading.dismiss();
        this.newComent=''
        this.getContactsPost();
      },
      (err) => {
        loading.dismiss();
        if (err.error === undefined || err.error === null) {
          this.util.presentToast('Error de conexión');
        } else {
          if (err.status === 401) {
            this.util.presentToast(
              'Las credenciales no son válidas, por favor cierre sesión e inicie nuevamente para utilizar las funciones de Topmai'
            );
          }
        }
      }
    );
  }

  async presentPopoverLikes(ev: any, datos: any) {
    const popover = await this.popoverController.create({
      component: PopoverLikesPage,
      cssClass: 'my-custom-class-like',
      componentProps: { data: datos },
      event: ev,
      translucent: true,
    });
    await popover.present();

    const { role } = await popover.onDidDismiss();
    console.log('onDidDismiss resolved with role', role);
  }

  async presentPopoverComents(ev: any, datos: any) {
    const popover = await this.popoverController.create({
      component: PopoverComentsPage,
      cssClass: 'my-custom-class-like',
      componentProps: { data: datos },
      event: ev,
      translucent: true,
    });
    await popover.present();

    const { role } = await popover.onDidDismiss();
    console.log('onDidDismiss resolved with role', role);
  }

  goBack() {
    // this.imageProfile = null;
    // this.imagePortada = null;
    this.flagImg = false;
    this.flagImg2 = false;
    this.idImage = '';
    this.loadingImg = false;
    this.loadingImg2 = false;
    // this.loading = true;
    this.event.publishSomeData({
      publication: 'add',
    });
    this.navController.navigateBack('/tabs/home');
  }

  onScroll(e) {
    if (e.detail.currentY > 200) {
      this.showHeader = true;
    } else {
      this.showHeader = false;
    }
  }

  async AlbumModal(datos) {
    const modal = await this.modalController.create({
      component: PrivacidadPage,
      cssClass: 'my-custom-class-privacidad',
      componentProps: { data: datos },
    });

    await modal.present();
    const response = await modal.onDidDismiss();
    if (response.role == 'exito') {
      this.ngOnInit();
    }
  }

  async presentPopover(ev: any, item) {
    const popover = await this.popoverController.create({
      component: PopoverPostPage,
      componentProps: { data: item },
      cssClass: 'my-custom-class-popover',
      event: ev,
      mode: 'ios',
      translucent: true,
    });
    await popover.present();

    const { role, data } = await popover.onDidDismiss();

    console.log(data);

    if (data == 0) {
      this.getContactsPost();
    }
    if (data === 'eliminar') {
      this.deletePost(item);
      this.getContactsPost(); // ✅ Refresca después de eliminar
    }
   
  }

  async openEULA() {
    const modal = await this.modalController.create({
      cssClass: 'modal-EULA',
      component: ModalEulaPage,
    });
    return await modal.present();
  }
  getAvatarUrl(profile: any,name:any): string {
 
    const image = profile?.trim() || '';
  
    // Verifica si image existe y NO es la imagen genérica por defecto
    const isCustomImage = image !== '' && image !== 'assets/avatarassetsimage.png';
    if (isCustomImage) {
      return image;
    }
  
    const fullName: string = name|| '';
    const firstLetter = fullName.charAt(0).toLowerCase();
  
    const charCode = firstLetter.charCodeAt(0);
    const aCode = 'a'.charCodeAt(0);
  
    if (charCode >= aCode && charCode <= aCode + 25) {
      const imageNumber = charCode - aCode + 1; // a=1, ..., z=26
      return `assets/fotos/${imageNumber}.png`;
    }
  
    // Si no es una letra válida, usa imagen por defecto
    return 'assets/avatarassetsimage.png';
  }
  sendReply(commentId: string, postId: string) {
    if (!this.replyText.trim()) return;
  
    const data = {
      fromId: this.iduser,               
      postId: postId,                    
      comment: this.replyText.trim(),    
      answeredPostCommentId: commentId   
    };
  
    this.redSocialService.replyComent(data).subscribe(
      (res: any) => {
        console.log('✅ Respuesta enviada', res);
        this.replyText = '';
        this.respondingToCommentId = null;
        this.getContactsPost(); 
      },
      (err) => {
        console.error('❌ Error al enviar respuesta:', err);
      }
    );
  }
  
  startReply(comment: any, item: any) {
    if (this.respondingToCommentId === comment.Id) {
      // Ya está abierto, así que lo cerramos
      this.respondingToCommentId = null;
    } else {
      // Abrimos este y cerramos el input de comentar la publicación
      this.respondingToCommentId = comment.Id;
      item.comentFlag = false;
    }
  }
  isCommentLikedByMe(comment: any): boolean {
    return comment?.PostCommentLikes_PostComment?.some((like: any) => like.FromId === this.iduser);
  }
  async likeComment(commentId: string) {
    const loading = await this.loadingController.create({
      mode: 'ios',
    });
    await loading.present();
  
    const data = {
      fromId: this.iduser,
      postCommentId: commentId,
    };
  
    this.redSocialService.likeComment(data).subscribe({
      next: () => {
        loading.dismiss();
        this.getContactsPost();
      },
      error: (err) => {
        loading.dismiss();
        console.error('Error al dar like al comentario', err);
        if (err.error === undefined || err.error === null) {
          this.util.presentToast('Error de conexión');
        } else {
          if (err.status === 401) {
            this.util.presentToast(
              'Las credenciales no son válidas, por favor cierre sesión e inicie nuevamente para utilizar las funciones de Topmai'
            );
          }
        }
      }
    });
  }
  toggleTraduccion(post: any) {
    console.log('traduciendo')
    const userLang = localStorage.getItem('language') || 'en';
  
    if (!post.traducido && !post.contenidoTraducido) {
      this.redSocialService.translateText(post.originalContent, userLang).subscribe({
        next: (res) => {
          post.contenidoTraducido = res.translatedText;
          post.traducido = true;
          post.Content = post.contenidoTraducido;
        },
        error: (err) => {
          console.error('Error al traducir:', err);
        }
      });
    } else {
      post.traducido = !post.traducido;
      post.Content = post.traducido ? post.contenidoTraducido : post.originalContent;
    }
  }
  
  
  
}