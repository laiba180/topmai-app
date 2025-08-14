import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ImageService } from 'src/app/services/profile/image.service';
import { LoadingController, ToastController, ActionSheetController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { UtilService } from 'src/app/services/util.service';
import { RedSocialService } from 'src/app/services/red-social.service';
import { Image } from './../../models/image.model';
import { Camera, CameraResultType, CameraSource, GalleryImageOptions } from '@capacitor/camera';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-add-post',
  templateUrl: './add-post.page.html',
  styleUrls: ['./add-post.page.scss'],
})
export class AddPostPage implements OnInit {

  arrayPhotos: any = [];
  url: any = null;
  photos: any = [];
  visibility = 0;
  content = '';
  idImages: any = [];
  lastresp = '';
  num: any = [{ select: false, index: 0 },
  { select: false, index: 1 },
  { select: false, index: 2 },
  { select: false, index: 3 },
  { select: false, index: 4 },
  { select: false, index: 5 }];
  iduser = localStorage.getItem('uid');
  actionSheet: any;

  constructor(
    private location: Location,
    private imageService: ImageService,
    public loadingController: LoadingController,
    private activateRoute: ActivatedRoute,
    private util: UtilService,
    private redSocialService: RedSocialService,
    public toastController: ToastController,
    private router: Router,
    private actionSheetController: ActionSheetController,
    private translate: TranslateService


  ) { }

  ngOnInit() {
  }

  async takePicture2(event, index: number) {

    const lit = 6 - this.arrayPhotos.length;
    console.log(lit);

    let position = index;

    this.actionSheet.dismiss();

    if (event.target.files.length > lit && lit > 0) {
      const mensaje = this.translate.instant('MAXIMO_IMAGENES', { lit: lit });
      this.util.presentToast(mensaje);
            event.preventDefault();
    }

    const files = Array.from(event.target.files).map(file => {
      const reader = new FileReader();

      return new Promise(resolve => {

        reader.onload = () => resolve(reader.result);
        const filen: any = file;
        reader.readAsDataURL(filen);

      });
    });

    const res = await Promise.all(files);

    if (res) {
      if (res.length > 6) {
        for (var i = 0; i < 6; ++i) {
          this.arrayPhotos[position] = <File>event.target.files[i];
          this.photos[position] = res[i];
          this.num[position].select = true;
          position = position + 1;
        }
      } else {
        for (var i = 0; i < res.length; ++i) {
          this.arrayPhotos[position] = <File>event.target.files[i];
          this.photos[position] = res[i];
          this.num[position].select = true;
          position = position + 1;
        }
      }
    }
  }


  async takeCamera(event, index: number) {

    const image = await Camera.getPhoto({
      quality: 60,
      allowEditing: false,
      source: CameraSource.Camera,
      resultType: CameraResultType.Base64
    });

    const imageUrl = 'data:image/' + image.format + ';base64,' + image.base64String;

    const imageServe = this.util.readAsBase64(image);

    this.arrayPhotos[index] = imageServe;
    this.photos[index] = imageUrl;
    this.num[index].select = true;

  };

  ngOnDestoy() {
    this.photos = [];
    this.arrayPhotos = [];
    this.url = null;
    this.visibility = 0;
    this.content = '';
    this.num = [{ select: false, index: 0 },
    { select: false, index: 1 },
    { select: false, index: 2 },
    { select: false, index: 3 },
    { select: false, index: 4 },
    { select: false, index: 5 }];
  }

  goBack() {
    this.photos = [];
    this.arrayPhotos = [];
    this.url = null;
    this.visibility = 0;
    this.content = '';
    this.num = [{ select: false, index: 0 },
    { select: false, index: 1 },
    { select: false, index: 2 },
    { select: false, index: 3 },
    { select: false, index: 4 },
    { select: false, index: 5 }];
    this.router.navigate(['/discover']);
  }

  goToProfile(id) {
    this.photos = [];
    this.arrayPhotos = [];
    this.url = null;
    this.visibility = 0;
    this.content = '';
    this.num = [{ select: false, index: 0 },
    { select: false, index: 1 },
    { select: false, index: 2 },
    { select: false, index: 3 },
    { select: false, index: 4 },
    { select: false, index: 5 }];
    this.location.back();
  }

  async submit() {
    const mensajeCargando = this.translate.instant('CARGANDO_');


    const loading = await this.loadingController.create({
      mode: 'ios',
      message: mensajeCargando
    });
    await loading.present();
    const dataPost: any = {
      content: this.content,
      private: this.visibility,
      publisherId: this.iduser
    };
    const mensajeExito = this.translate.instant('POSTEADO_EXITO');


    const toast = await this.toastController.create({
      message: mensajeExito,
      duration: 2000
    });
    this.redSocialService.createPost(dataPost).subscribe(
      async (res: any) => {
        // this.sendPhotos2(res.id);
        const idpost = res.id;

        console.log(this.arrayPhotos);
        const imagesLength = this.arrayPhotos.filter(x => x !== null).length;
        if (imagesLength > 0) {
          let cont = 1;
          let index = -1;
          console.log('length img' + imagesLength);
          for (let i = 0; i < imagesLength; i++) {
            index++;
            let file = this.arrayPhotos[index];
            console.log(file);
            while (file === null) {
              index++;
              file = this.arrayPhotos[index];
              console.log(file);

            }

            this.imageService.generateUrl(file).subscribe(x => {
              const imagex = new Image();
              imagex.urlImage = x.value.urlImage;
              console.log(imagex.urlImage);
              this.imageService.createimage(imagex.urlImage).then(i => {
                const data: any = {
                  idImage: i.value,
                  idPost: idpost
                };
                console.log(i);

                this.redSocialService.addImageToPost(data).subscribe(
                  (res: any) => {
                    console.log(res);
                    console.log(res, cont);
                    if (res.value && cont == imagesLength) {
                      loading.dismiss();
                      toast.present();
                      this.goToProfile(this.iduser);
                    }
                    cont++;
                  }, (err: any) => {
                    console.log(err);
                    loading.dismiss();
                    this.util.presentToast(err.error.error);
                  });

              }).catch(error => {
                console.log(error);
                loading.dismiss();
                this.util.presentToast(error.error.value);
              });
            }, error => {
              console.log(error);
              loading.dismiss();
              this.util.presentToast(error.error.value);
            });

          }
        } else {
          loading.dismiss();
          toast.present();
          this.goToProfile(this.iduser);
        }



      }, (err: any) => {
        console.log(err);
        loading.dismiss();
        this.util.presentToast(err.error.error);
      });
  }

  /*async submit(){
    const loading = await this.loadingController.create({
      mode: 'ios',
      message: 'Cargando...'
    });
    await loading.present();
      var dataPost: any = {
        content: this.content,
        private: this.visibility,
        publisherId : this.iduser
      };
      const toast = await this.toastController.create({
          message: 'Posteado con exito!',
          duration: 2000
        });
        this.redSocialService.createPost(dataPost).subscribe(
          async (res: any) => {
            // this.sendPhotos2(res.id);
            var idpost = res.id;
            if(this.arrayPhotos.length > 0){
              var cont = 1;
              for (let index = 0; index < this.arrayPhotos.length; index++) {
                const file = this.arrayPhotos[index];

                this.imageService.generateUrl(file).subscribe(x => {
                let imagex = new Image();
                imagex.urlImage = x.value.urlImage;

                this.imageService.create(imagex.urlImage).subscribe(i => {
                  var data: any = {
                    idImage: i.value,
                    idPost: idpost
                  };
                  this.redSocialService.addImageToPost(data).subscribe(
                    async (res: any) => {
                      console.log(res,cont);
                      if (res.value && cont == this.arrayPhotos.length) {
                        loading.dismiss();
                        toast.present();
                        this.goToProfile(this.iduser);
                      }
                      cont++;
                    }, async (err: any) => {
                      console.log(err);
                      loading.dismiss();
                      this.util.presentToast(err.error.error);
                    });

                }, error => {
                  console.log(error);
                  loading.dismiss();
                  this.util.presentToast(error.error.value);
                });
              }, error => {
                console.log(error);
                loading.dismiss();
                this.util.presentToast(error.error.value);
              });

              }
            }else
            {
              loading.dismiss();
              toast.present();
              this.goToProfile(this.iduser);
            }

          }, (err: any) => {
            console.log(err);
            loading.dismiss();
            this.util.presentToast(err.error.error);
          });
  }*/

  async presentActionSheet(index) {
    const textoCancelar = this.translate.instant('CANCELAR');
    const textoEliminar = this.translate.instant('ELIMINAR');
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: textoEliminar,
          handler: () => {
            console.log('Delete clicked');
            this.deleteImage(index);
          },
        },
        {
          text: textoCancelar,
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

  deleteImage(index) {
    this.arrayPhotos[index] = null;
    this.photos[index] = null;
    this.num[index].select = false;
  }

  async presentActionSheetPhoto(event, index) {
    const textoCamara = this.translate.instant('CAMARA');
    const textoGaleria = this.translate.instant('GALERIA');
    const textoCancelar = this.translate.instant('CANCELAR');
    this.actionSheet = await this.actionSheetController.create({
      cssClass: 'my-custom-class-action',
      mode: 'md',
      buttons: [
        {
          text: textoCamara,
          icon: 'camera-outline',
          handler: () => {
            console.log('Delete clicked');
            this.takeCamera(event, index);
          }
        },
        {
          text: textoGaleria,
          icon: 'images-outline',
          handler: () => {
            document.getElementById('filesx2').click();
          },
        },
        {
          text: textoCancelar,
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

}
