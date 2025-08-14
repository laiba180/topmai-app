import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { CartService } from 'src/app/services/cart.service';
import { PublicationService } from 'src/app/services/publication.service';
import { LoadingController, PopoverController } from '@ionic/angular';
import { PopupCartPage } from 'src/app/popup-cart/popup-cart.page';
import { AuthenticationService } from 'src/app/services/authentication.service';

@Component({
  selector: 'app-my-cart',
  templateUrl: './my-cart.page.html',
  styleUrls: ['./my-cart.page.scss'],
})
export class MyCartPage implements OnInit {
  arrayItems: any = [];
  items = 0;
  allCategorys: any = [];
  loading = false;
  defaultImg = 'https://i.ibb.co/THyqQx5/image-not-found.png';
  total = 0;
  idCart = '';
  seleccionar = false;

  constructor(
    private location: Location,
    private cartService: CartService,
    private publicationService: PublicationService,
    public popoverController: PopoverController,
    public loadingController: LoadingController,
    private readonly authenticationService: AuthenticationService
  ) {}

  async presentPopover(ev: any, id: string) {
    const popover = await this.popoverController.create({
      component: PopupCartPage,
      cssClass: 'my-custom-class-popover',
      componentProps: { data: id },
      event: ev,
      translucent: true,
    });
    await popover.present();

    const { data, role } = await popover.onDidDismiss();
    const loading = await this.loadingController.create({
      cssClass: 'my-custom-class1',
      message: 'Cargando...',
    });
    console.log('onDidDismiss resolved with role', role);
    if (data === 0 && role === 'exito') {
      await loading.present();
      this.ngOnInit();
    }

    loading.dismiss();
  }

  ngOnInit() {
    this.getCart();
    this.getAllCategory();
  }

  goBack() {
    this.location.back();
  }

  calcularTotal() {
    if (this.arrayItems.length > 0) {
      for (const item of this.arrayItems) {
        this.total += item.publication.price * item.amount;
        console.log(this.total);
      }
    }
  }

  getCart() {
    this.cartService
      .getCartByProfile(this.authenticationService.userId)
      .subscribe(
        (res: any) => {
          console.log(res);
          this.idCart = res.id;
          this.arrayItems = res.cartPublications;
          this.items = this.arrayItems.length;
          console.log(this.arrayItems);
          this.calcularTotal();
        },
        (err: any) => {
          console.log(err);
        },
        () => {}
      );
  }

  getAllCategory() {
    this.loading = true;
    this.publicationService
      .getAllCategory()
      .then((res: any) => {
        this.allCategorys = res;
      })
      .catch((err: any) => {
        console.log(err);
      })
      .finally(() => {
        this.loading = false;
      });
  }

  goToCategory() {}
}
