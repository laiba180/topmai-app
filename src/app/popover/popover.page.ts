import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavParams, PopoverController, ToastController } from '@ionic/angular';
import { PublicationService } from '../services/publication.service';

@Component({
  selector: 'app-popover',
  templateUrl: './popover.page.html',
  styleUrls: ['./popover.page.scss'],
})
export class PopoverPage implements OnInit {

  data: any = [];
  statusPublication = 0;
  idPublication = '';
  addStockActive = false;
  deleteStockActive = false;
  pausePublicationActive = false;
  unavailableActive = false;
  finalizePublicationActive = false;
  republishPuiblication = false;
  addStock = 0;
  response = 'exito';

  constructor(private navParams: NavParams,
    private publicationService: PublicationService,
    public toastController: ToastController,
    private popover: PopoverController,
    private router: Router
    ) {}

  ngOnInit() {
    this.data = this.navParams.get('data');
    console.log(this.data);
  }

  closePopover() {
    this.popover.dismiss(0,this.response,'');
  }

  agregarStockActive(){
    if (this.addStockActive === false) {
      this.addStockActive = true;
    }else{
      this.addStockActive = false;
    }
  }

  agregarStock(){
    if (this.addStock > 0) {
      this.publicationService.editPublication(this.data).subscribe(
        async (res: any) => {
          console.log(res);
          this.addStockActive = false;
          const toast = await this.toastController.create({
            message: 'Stock agregado con exito!',
            duration: 2000,
            position: 'top',
          });
          toast.present();
          this.closePopover();
        }, (err: any) => {
          console.log(err);
        }, () => {
        }
      );
    }
  }

  elimarPublicacionActive(){
    if (this.deleteStockActive === false) {
      this.deleteStockActive = true;
    } else {
      this.deleteStockActive = false;
    }
  }


  editarPublicacion(){
    this.router.navigate(['add-publication',this.data.PublicationId]);
    this.closePopover();
  }

  eliminarPublicacion(){
    this.publicationService.deletePublication(this.data.PublicationId).subscribe(
      async (res: any) => {
        this.deleteStockActive = false;
        const toast = await this.toastController.create({
          message: 'Publicacion Eliminada con exito!',
          duration: 2000,
          position: 'top',
        });
        toast.present();
        this.popover.dismiss(0,'eliminado','');
      }, async (err: any) => {
        if(err.status === 200) {
          this.deleteStockActive = false;
          const toast = await this.toastController.create({
            message: 'Publicacion Eliminada con exito!',
            duration: 2000,
            position: 'top',
          });
          toast.present();
          this.popover.dismiss(0,'eliminado','');
        }
      }, () => {
      }
    );
  }

  editarPublicacionActive(){

  }


  pausarPublicacionActive(){
    if (this.pausePublicationActive === false) {
      this.pausePublicationActive = true;
    } else {
      this.pausePublicationActive = false;
    }
  }

  pausarPublicacion(){
    this.publicationService.changeStatusPublication(this.data.PublicationId,3).subscribe(
      async (res: any) => {
        console.log(res);
        this.pausePublicationActive = false;
        const toast = await this.toastController.create({
          message: 'Publicacion Pausada con exito!',
          duration: 2000,
          position: 'top',
        });
        toast.present();
        this.closePopover();
      }, (err: any) => {
        console.log(err);
      }, () => {
      }
    );
  }

  marcarAgotadoActive(){
    if (this.unavailableActive === false) {
      this.unavailableActive = true;
    } else {
      this.unavailableActive = false;
    }
  }

  marcarAgotado(){
    this.publicationService.changeStatusPublication(this.data.PublicationId,2).subscribe(
      async (res: any) => {
        console.log(res);
        this.unavailableActive = false;
        const toast = await this.toastController.create({
          message: 'Publicacion marcada como agotada con exito!',
          duration: 2000,
          position: 'top',
        });
        toast.present();
        this.closePopover();
      }, (err: any) => {
        console.log(err);
      }, () => {
      }
    );
  }

  finalizarPublicacionActive(){
    if(this.finalizePublicationActive === false){
      this.finalizePublicationActive = true;
    }else{
      this.finalizePublicationActive = false;
    }
  }

  finalizarPublicacion(){
    this.publicationService.changeStatusPublication(this.data.PublicationId,4).subscribe(
      async (res: any) => {
        console.log(res);
        this.finalizePublicationActive = false;
        const toast = await this.toastController.create({
          message: 'Publicacion finalizada con exito!',
          duration: 2000,
          position: 'top',
        });
        toast.present();
        this.closePopover();
      }, (err: any) => {
        console.log(err);
      }, () => {
      }
    );
  }

  renovarPublicacionActive(){
    console.log(this.data.PublicationId);

    if (this.republishPuiblication === false) {
      this.republishPuiblication = true;
    } else {
      this.republishPuiblication = false;
    }
  }

  renovarPublicacion(){
    this.publicationService.republishPublication(this.data.PublicationId).subscribe(
      async (res: any) => {
        console.log(res);
        this.republishPuiblication = false;
        const toast = await this.toastController.create({
          message: 'Publicacion renovada con exito!',
          duration: 2000,
          position: 'top',
        });
        toast.present();
        this.closePopover();
      }, (err: any) => {
        console.log(err);
      }, () => {
      }
    );
  }

  compartirPublicacion(){

  }

}
