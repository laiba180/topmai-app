import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { PublicationService } from 'src/app/services/publication.service';
import { Router } from '@angular/router';
import { PopoverPage } from 'src/app/popover/popover.page';
import {
  LoadingController,
  PopoverController,
  ToastController,
  NavController,
} from '@ionic/angular';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Component({
  selector: 'app-my-publications',
  templateUrl: './my-publications.page.html',
  styleUrls: ['./my-publications.page.scss'],
})
export class MyPublicationsPage implements OnInit {
  arrayPublications: any = [];
  publicadas = 0;
  filtrar = 'todas';
  defaultImg = 'assets/nodisponible.png';
  publicationsSelected: any = [];
  seleccionar = false;
  showEmpty = false;

  constructor(
    private location: Location,
    private publicationService: PublicationService,
    private router: Router,
    public toastController: ToastController,
    public loadingController: LoadingController,
    public popoverController: PopoverController,
    public navCtrl: NavController,
    private readonly authenticationService: AuthenticationService
  ) {}

  async presentPopover(ev: any, datos: any) {
    const popover = await this.popoverController.create({
      component: PopoverPage,
      cssClass: 'my-custom-class-popover',
      componentProps: { data: datos },
      event: ev,
      translucent: true,
    });
    await popover.present();

    const { role } = await popover.onDidDismiss();
    const loading = await this.loadingController.create({
      cssClass: 'my-custom-class1',
      message: 'Cargando...',
    });
    if (role === 'exito') {
      await loading.present();
      this.ngOnInit();
    } else if (role === 'eliminado') {
      this.getPublicationsByProfile(this.authenticationService.userId);
    }
    loading.dismiss();
  }

  async ngOnInit() {
    this.getPublicationsByProfile(this.authenticationService.userId);
  }

  onChange(event: any) {
    if (this.filtrar === 'selectRenovar' || this.filtrar === 'selectEliminar') {
      this.seleccionar = true;
    } else {
      this.seleccionar = false;
      this.publicationsSelected = [];
    }
  }

  marcarAgotado(id: string) {
    console.log(id);
    this.publicationService.changeStatusPublication(id, 2).subscribe(
      async (res: any) => {
        console.log(res);
        const toast = await this.toastController.create({
          message: 'Publicacion marcada como agotada con exito!',
          duration: 2000,
          position: 'top',
        });
        toast.present();
        this.ngOnInit();
      },
      (err: any) => {
        console.log(err);
      },
      () => {}
    );
  }

  renovarPublicacion(id: string) {
    console.log(id);
    this.publicationService.changeStatusPublication(id, 1).subscribe(
      async (res: any) => {
        console.log(res);
        const toast = await this.toastController.create({
          message: 'Publicacion renovada con exito!',
          duration: 2000,
          position: 'top',
        });
        toast.present();
        this.ngOnInit();
      },
      (err: any) => {
        console.log(err);
      },
      () => {}
    );
  }

  sendRemoveMultiplePublications() {
    if (this.publicationsSelected.length === 0) {
      console.log('vacio');
    } else {
      this.publicationService
        .removeMultiplePublications(this.publicationsSelected)
        .subscribe(
          async (res: any) => {
            console.log(res);
            const toast = await this.toastController.create({
              message: 'Publicaciones eliminadas con éxito',
              duration: 2000,
              position: 'bottom',
            });
            toast.present();
            this.ngOnInit();
            this.filtrar = 'todas';
            this.publicationsSelected = [];
            this.seleccionar = false;
          },
          (err: any) => {
            console.log(err);
          },
          () => {}
        );
    }
  }

  sendRenewMultiplePublications() {
    if (this.publicationsSelected.length === 0) {
      console.log('vacio');
    } else {
      this.publicationService
        .renewMultiplePublications(this.publicationsSelected)
        .subscribe(
          async (res: any) => {
            console.log(res);
            const toast = await this.toastController.create({
              message: 'Publicaciones renovadas con éxito',
              duration: 2000,
              position: 'bottom',
            });
            toast.present();
            this.ngOnInit();
            this.filtrar = 'todas';
            this.publicationsSelected = [];
            this.seleccionar = false;
          },
          (err: any) => {
            console.log(err);
          },
          () => {}
        );
    }
  }

  async onChangeSelectPublication(event: any, id: string, status: number) {
    let canceled = false;
    if (event.detail.checked) {
      if (this.filtrar === 'selectRenovar') {
        this.publicationsSelected.push({ id });
        if (status === 1) {
          this.publicationsSelected.pop();
          canceled = true;
          const toast = await this.toastController.create({
            message: 'No puedes renovar una publicacion activa',
            duration: 2000,
            position: 'bottom',
          });
          toast.present();
        }
      } else {
        this.publicationsSelected.push({ id });
      }
    } else if (!event.detail.checked) {
      this.publicationsSelected.pop();
    } else if (canceled) {
      event.detail.checked = false;
    }
    return event.detail.checked;
  }

  goBack() {
    this.location.back();
  }

  publicar() {
    this.navCtrl.navigateForward(['/add-publication']);
  }

  editar(id: string) {
    this.router.navigate(['/add-publication', id]);
  }

  goToPublication(id: string) {
    this.router.navigate(['/publication-detail', id]);
  }

  getPublicationsByProfile(id: string) {
    this.publicationService.getPublicationsByProfile(id).subscribe(
      (res: any) => {
        this.arrayPublications = res;
        this.publicadas = this.arrayPublications.length;
        if (this.publicadas === 0) {
          this.showEmpty = true;
        }
      },
      (err: any) => {
        this.showEmpty = true;
      },
      () => {}
    );
  }
}
