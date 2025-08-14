import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { LoadingController, ModalController, Platform, PopoverController, ToastController } from '@ionic/angular';
import { PrivacidadPage } from '../privacidad/privacidad.page';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { ImageService } from 'src/app/services/profile/image.service';
import { UtilService } from 'src/app/services/util.service';
import { RedSocialService } from 'src/app/services/red-social.service';
import { ModalSwipePage } from 'src/app/modal-swipe/modal-swipe.page';
import { PopoverLikesPage } from 'src/app/popover-likes/popover-likes.page';
import { PopoverComentsPage } from 'src/app/popover-coments/popover-coments.page';
// import {SafeArea} from '@aashu-dubey/capacitor-statusbar-safe-area';

import { Image } from '../../models/image.model';
import { SafeArea } from '@aashu-dubey/capacitor-statusbar-safe-area';


@Component({
    selector: 'app-discovertwo',
    templateUrl: './discovertwo.page.html',
    styleUrls: ['./discovertwo.page.scss'],
})
export class DiscovertwoPage implements OnInit {


    showHeader;
    items;
    id = '';
    openImg = false;
    iduser = localStorage.getItem('uid');
    fullName = '';
    imageProfile1: any = null;
    imagePortada1: any = null;
    perfil: any;
    flagImg = false;
    flagImg2 = false;
    idImage = '';
    loadingImg = false;
    loadingImg2 = false;
    loading1 = true;
    empty = false;
    deleted=false;
    // ========== NO SE USA =================
    slideOpts = {
        initialSlide: 1,
        speed: 400,
    };

    constructor(
        private location: Location,
        public modalController: ModalController,
        private activateRoute: ActivatedRoute,
        public api: ApiService,
        private imageService: ImageService,
        private util: UtilService,
        public toastController: ToastController,
        private redSocialService: RedSocialService,
        public loadingController: LoadingController,
        public popoverController: PopoverController,
        private router: Router,
        private platform: Platform
    ) {
        this.showHeader = false;
    }

    ngOnInit() {
        this.id = this.activateRoute.snapshot.params.id;
        this.getProfile(this.id);
        this.getPostByProfileId(this.id);

        this.platform.ready().then(async () => {
          
           
           
        });
    }

    ionViewWillEnter() {
        this.id = this.activateRoute.snapshot.params.id;
        this.getPostByProfileId(this.id);
    }

    ngOnDestoy() {
        // this.imageProfile1 = null;
        // this.imagePortada1 = null;
        this.flagImg = false;
        this.flagImg2 = false;
        this.idImage = '';
        this.loadingImg = false;
        this.loadingImg2 = false;
        // this.loading1 = true;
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


    async openSwipe(images: any, indexImg: number) {
        const modal = await this.modalController.create({
            component: ModalSwipePage,
            componentProps: {
                images, indexImg
            },
            cssClass: 'transparent-modal'
        });
        modal.present();
    }

    openImage() {
        this.openImg = true;
    }

    async getProfile(id) {
        this.api.getProfile(id).subscribe(async (res: any) => {
            console.log(res);
            this.perfil = res.result;
            this.fullName = this.perfil.FullName;
            this.imageProfile1 = this.perfil.UrlImage;
            this.imagePortada1 = this.perfil.UrlPrincipalImage;
            this.loading1 = false;
        }, error => {
            this.loading1 = false;
            if (error.error) {
                if (error.statusText === 'Unknown Error') {
                    this.util.presentToast('Error de conexión , intentando conectar nuevamente .. ');
                    setTimeout(() => {
                        this.getProfile(this.id);
                        this.getPostByProfileId(this.id);
                    }, 10000);
                } else {
                    if (error.error === 'Las credenciales no son válidas') {
                        const msj = 'Los credenciales de login no son válidas , cierre sesión e inicie nuevamente para utilizar ' +
                            'las funciones de topmai';
                        this.util.presentToast(msj);
                    }
                }
            }
        });
    }

    async getPostByProfileId(id) {
        await this.redSocialService.getPostByProfileId({ id }).subscribe((res: any) => {
            console.log(res);
            if (res.length > 0) {
                this.items = res;
                this.empty = false;
            } else {
                this.empty = true;
            }
        }, error => {
            this.util.presentToast(error?.error?.error);
        });
    }

    deleteActive(item: any) {
        this.deleted = this.deleted === false;

    }

    async deletePost(item: any) {
        const loading = await this.loadingController.create();
        await loading.present();
        const data = { Id: item.Id, Deleted: true };
        await this.redSocialService.editPostById(data).subscribe(async (res: any) => {

            console.log(res);
            this.deleteActive(item);
            loading.dismiss();
            const toast = await this.toastController.create({
                message: 'Post Eliminado',
                duration: 2000
            });
            item.delete = item.delete === false;
            this.items=[];
            toast.present();
            this.ngOnInit();
        }, (err) => {
            loading.dismiss();
            if (err.error === undefined || err.error === null) {
                this.util.presentToast('Error de conexión');
            } else {
                if (err.error.error === 'Las credenciales no son válidas') {
                    const msj = 'Los credenciales de login no son válidas , cierre sesión e inicie nuevamente para ' +
                        'utilizar las funciones de topmai';
                    this.util.presentToast(msj);
                }
            }
        });
    }

    getImage(ids, type) {
        this.api.getimage({ id: ids }).subscribe((res: any) => {
            console.log(res);

            if (res.urlImage) {
                if (type === 1) {
                    this.imageProfile1 = res.urlImage;
                } else if (type === 2) {
                    this.imagePortada1 = res.urlImage;
                }
            }
        }, () => {
        });
    }

    async takePicture3(event: any, type: number) {
        const input = event.target.files[0] as File;
        const reader = new FileReader();

        reader.onload = (event: any) => {
            if (type === 1) {
                this.imageProfile1 = event.target.result;
                this.flagImg = true;
                this.sendPhotos3(input, type);
            } else if (type === 2) {
                this.imagePortada1 = event.target.result;
                this.flagImg2 = true;
                this.sendPhotos3(input, type);
            }
        };

        reader.readAsDataURL(event.target.files[0]);
    }

    sendPhotos3(file, type) {
        if (type === 1) {
            this.loadingImg = true;
        } else if (type === 2) {
            this.loadingImg2 = true;
        }

        this.imageService.generateUrl(file).subscribe(x => {
            const image = new Image();
            image.urlImage = x.value.urlImage;

            this.imageService.createimage(image.urlImage).then(i => {
                this.idImage = i.value;
                console.log(this.idImage);
                if (type === 1) {
                    this.loadingImg = false;
                    this.updateImageProfile(this.idImage);
                } else if (type === 2) {
                    this.loadingImg2 = false;
                    this.updateImagePortada(this.idImage);
                }
            }).catch(error => {
                this.util.presentToast(error?.error?.error);
            });
        }, error => {
            this.util.presentToast(error?.error?.error);
        });
    }

    async updateImageProfile(idimage) {
        this.loadingImg = true;
        const data = { Id: this.iduser, ImageId: idimage };
        console.log(data);
        this.api.updateProfile(data).subscribe((res: any) => {

            console.log(res);
            this.flagImg = false;
            this.loadingImg = false;
            this.presentToastImg('perfil');
        }, (err) => {
            if (err.error === undefined || err.error === null) {
                this.util.presentToast('Error de conexión');
            } else {
                if (err.error.error === 'Las credenciales no son válidas') {
                    const msj = 'Los credenciales de login no son válidas , cierre sesión e inicie nuevamente ' +
                        'para utilizar las funciones de topmai';
                    this.util.presentToast(msj);
                }
            }
        });
    }

    async updateImagePortada(idimage) {
        this.loadingImg2 = true;
        const data = { Id: this.iduser, PrincipalImageId: idimage };
        console.log(data);
        this.api.updateProfile(data).subscribe((res: any) => {
            console.log(res);
            this.flagImg2 = false;
            this.loadingImg2 = false;
            this.presentToastImg('portada');
        }, (err) => {
            if (err.error === undefined || err.error === null) {
                this.util.presentToast('Error de conexión');
            } else {
                if (err.error.error === 'Las credenciales no son válidas') {
                    const msj = 'Los credenciales de login no son válidas , cierre sesión e inicie nuevamente para utilizar ' +
                        'las funciones de topmai';
                    this.util.presentToast(msj);
                }
            }
        });
    }

    async presentToastImg(type: string) {
        const toast = await this.toastController.create({
            message: 'Imagen de ' + type + ' actualizada con éxito',
            duration: 2000
        });
        toast.present();
    }


    goBack() {
        // this.imageProfile1 = null;
        // this.imagePortada1 = null;
        this.flagImg = false;
        this.flagImg2 = false;
        this.idImage = '';
        this.loadingImg = false;
        this.loadingImg2 = false;
        // this.loading1 = true;
        this.location.back();
    }

    onScroll(e) {
        // console.log(e.detail.currentY);
        this.showHeader = e.detail.currentY > 200;
    };

    async albumModal(datos) {
        const modal = await this.modalController.create({
            component: PrivacidadPage,
            cssClass: 'my-custom-class-privacidad',
            componentProps: { data: datos }
        });

        await modal.present();
        const response = await modal.onDidDismiss();
        if (response.role === 'exito') {
            this.ngOnInit();
        }
    }
    getAvatarUrl(profile: any): string {
        const urlImage = profile?.UrlImage?.trim() || '';
      
        // Verifica si la URL no está vacía y no es la imagen por defecto
        const isCustomImage = urlImage !== '' && urlImage !== 'assets/avatarassetsimage.png';
        if (isCustomImage) {
          return urlImage;
        }
      
        const fullName: string = profile?.FullName || '';
        const firstLetter = fullName.charAt(0).toLowerCase();
      
        const charCode = firstLetter.charCodeAt(0);
        const aCode = 'a'.charCodeAt(0);
      
        if (charCode >= aCode && charCode <= aCode + 25) {
          const imageNumber = charCode - aCode + 1; // a=1, b=2, ..., z=26
          return `assets/fotos/${imageNumber}.png`;
        }
      
        // Si no es una letra válida, usa imagen por defecto
        return 'assets/avatarassetsimage.png';
      }
}
